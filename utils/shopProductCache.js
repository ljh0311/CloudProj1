import localProductsData from '../data/products.json';

const SHOP_PRODUCTS_STORAGE_KEY = 'kappy_shop_products';

function normalizeProduct(product, fallbackId) {
  return {
    id: product.id ?? fallbackId,
    name: product.name ?? 'Untitled Product',
    price: Number(product.price) || 0,
    category: product.category ?? '',
    image: product.image ?? '/images/demoProduct.jpg',
    material: product.material ?? 'N/A',
    description: product.description ?? '',
    size_s_stock: Number(product.size_s_stock) || 0,
    size_m_stock: Number(product.size_m_stock) || 0,
    size_l_stock: Number(product.size_l_stock) || 0,
  };
}

export function getSeededProducts() {
  const localProducts = Array.isArray(localProductsData.products) ? localProductsData.products : [];
  return localProducts.map((product, index) =>
    normalizeProduct(product, `seeded-product-${index}`)
  );
}

export function saveProductsToCache(products) {
  if (typeof window === 'undefined') {
    return;
  }

  const normalizedProducts = Array.isArray(products)
    ? products.map((product, index) => normalizeProduct(product, `cached-product-${index}`))
    : [];

  try {
    window.localStorage.setItem(SHOP_PRODUCTS_STORAGE_KEY, JSON.stringify(normalizedProducts));
  } catch (error) {
    console.error('Error saving shop products to localStorage:', error);
  }
}

export function loadProductsFromCache() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const cachedProducts = window.localStorage.getItem(SHOP_PRODUCTS_STORAGE_KEY);
    if (!cachedProducts) {
      return [];
    }

    const parsedProducts = JSON.parse(cachedProducts);
    if (!Array.isArray(parsedProducts)) {
      return [];
    }

    return parsedProducts.map((product, index) =>
      normalizeProduct(product, `cached-product-${index}`)
    );
  } catch (error) {
    console.error('Error loading shop products from localStorage:', error);
    return [];
  }
}

export function getProductsWithSeedFallback() {
  const cachedProducts = loadProductsFromCache();
  if (cachedProducts.length > 0) {
    return cachedProducts;
  }

  const seededProducts = getSeededProducts();
  saveProductsToCache(seededProducts);
  return seededProducts;
}
