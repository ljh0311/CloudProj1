import { getProducts, getProductById, createProduct } from '../../lib/db-service-postgres';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';
import { testConnection, getDebugInfo } from '../../lib/postgres';
import { withDatabaseErrorHandling, createErrorResponse } from '../../utils/databaseErrorHandler';
import localProductsData from '../../data/products.json';

function createProductsResponse(products, source = 'database') {
  return {
    products,
    source,
  };
}

function getLocalProducts() {
  return localProductsData.products || [];
}

function getLocalProductById(productId) {
  return getLocalProducts().find(product => String(product.id) === String(productId));
}

export default withDatabaseErrorHandling(async function handler(req, res) {
  console.log('Products API called:', req.method, req.query);

  // Get session to check if user is admin
  const session = await getServerSession(req, res, authOptions);
  const isAdmin = session?.user?.role === 'admin';

  // Test database connection first
  const connectionTest = await testConnection();
  if (!connectionTest.success) {
    console.error('Database connection test failed:', connectionTest.error);
    const debugInfo = await getDebugInfo();
    console.error('Database debug info:', debugInfo);

    if (req.method === 'GET') {
      if (req.query.id) {
        const fallbackProduct = getLocalProductById(req.query.id);

        if (fallbackProduct) {
          console.warn(
            'Serving local product fallback because PostgreSQL is unavailable',
            req.query.id
          );
          return res.status(200).json(fallbackProduct);
        }

        return res.status(404).json({
          success: false,
          error: 'Product not found',
          details: {
            suggestion: 'There is an error, please try again',
          },
        });
      }

      const fallbackProducts = getLocalProducts();
      console.warn('Serving local product fallback because PostgreSQL is unavailable');
      return res.status(200).json(createProductsResponse(fallbackProducts, 'local-fallback'));
    }

    // For non-admin users, return generic error
    if (!isAdmin) {
      return res.status(503).json({
        success: false,
        error: 'Service temporarily unavailable',
        details: {
          suggestion: 'There is an error, please try again',
        },
      });
    }

    // For admin users, return detailed error
    const errorResponse = createErrorResponse(
      new Error(connectionTest.error),
      'connect to database'
    );
    errorResponse.details = {
      ...errorResponse.details,
      debugInfo: debugInfo,
      suggestion: connectionTest.details?.suggestion || 'Check your database configuration',
    };

    return res.status(503).json(errorResponse);
  }
  console.log('Database connection test successful');

  // Check authentication for POST requests
  if (req.method === 'POST') {
    if (!session || session.user.role !== 'admin') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  switch (req.method) {
    case 'GET':
      try {
        const productId = req.query.id;
        if (productId) {
          console.log('Fetching single product:', productId);
          const result = await getProductById(productId);
          if (!result.success) {
            console.error('Failed to fetch product:', result.error);
            // For non-admin users, return generic error
            if (!isAdmin) {
              return res.status(404).json({
                success: false,
                error: 'Product not found',
                details: {
                  suggestion: 'There is an error, please try again',
                },
              });
            }
            // For admin users, return detailed error
            return res.status(404).json({ error: result.error });
          }
          return res.status(200).json(result.data);
        }

        console.log('Fetching all products');
        const result = await getProducts();
        console.log('Products query result:', {
          success: result.success,
          errorMessage: result.error,
          productCount: result.data?.length,
        });

        if (!result.success) {
          console.error('Failed to fetch products:', result.error);
          // For non-admin users, return generic error
          if (!isAdmin) {
            return res.status(500).json({
              success: false,
              error: 'Failed to fetch products',
              details: {
                suggestion: 'There is an error, please try again',
              },
            });
          }
          // For admin users, return detailed error
          return res.status(500).json({
            error: result.error,
            message: 'Failed to fetch products from database',
          });
        }

        console.log('Successfully fetched products:', result.data.length);
        return res.status(200).json(createProductsResponse(result.data));
      } catch (error) {
        console.error('Products API Error:', error);
        // For non-admin users, return generic error
        if (!isAdmin) {
          return res.status(500).json({
            success: false,
            error: 'Failed to fetch products',
            details: {
              suggestion: 'There is an error, please try again',
            },
          });
        }
        // For admin users, return detailed error
        const errorResponse = createErrorResponse(error, 'fetch products');
        return res.status(500).json(errorResponse);
      }

    case 'POST':
      try {
        console.log('Creating new product:', req.body);
        const result = await createProduct(req.body);
        if (!result.success) {
          console.error('Failed to create product:', result.error);
          return res.status(400).json({ error: result.error });
        }
        console.log('Successfully created product:', result.data.id);
        return res.status(201).json(result.data);
      } catch (error) {
        console.error('Create Product Error:', error);
        // For non-admin users, return generic error (though they shouldn't reach here)
        if (!isAdmin) {
          return res.status(500).json({
            success: false,
            error: 'Failed to create product',
            details: {
              suggestion: 'There is an error, please try again',
            },
          });
        }
        // For admin users, return detailed error
        const errorResponse = createErrorResponse(error, 'create product');
        return res.status(500).json(errorResponse);
      }

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
});
