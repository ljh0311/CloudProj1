/**
 * PM2 config — no secrets here. Set variables in `.env` (gitignored) or export before `pm2 start`.
 * Supports DB_* (app) or legacy MYSQL_* names from your env file.
 */
require('dotenv').config();

function req(label, value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    throw new Error(
      `[ecosystem.config.js] Missing ${label}. Define it in .env or the shell before starting PM2.`
    );
  }
  return value;
}

const dbHost = process.env.DB_HOST || process.env.MYSQL_HOST;
const dbUser = process.env.DB_USER || process.env.MYSQL_USER;
const dbPassword = process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD;
const dbName = process.env.DB_NAME || process.env.MYSQL_DATABASE;

module.exports = {
  apps: [
    {
      name: 'kappy',
      script: './node_modules/next/dist/bin/next',
      args: 'start',
      env: {
        NODE_ENV: process.env.NODE_ENV || 'production',
        PORT: String(process.env.PORT || 3000),
        DB_HOST: req('DB_HOST or MYSQL_HOST', dbHost),
        DB_USER: req('DB_USER or MYSQL_USER', dbUser),
        DB_PASSWORD: req('DB_PASSWORD or MYSQL_PASSWORD', dbPassword),
        DB_NAME: req('DB_NAME or MYSQL_DATABASE', dbName),
        ...(process.env.DB_PORT && { DB_PORT: process.env.DB_PORT }),
        NEXTAUTH_URL: req('NEXTAUTH_URL', process.env.NEXTAUTH_URL),
        NEXTAUTH_SECRET: req('NEXTAUTH_SECRET', process.env.NEXTAUTH_SECRET),
        NEXT_PUBLIC_API_URL: req(
          'NEXT_PUBLIC_API_URL',
          process.env.NEXT_PUBLIC_API_URL
        ),
        ...(process.env.SESSION_SECRET && {
          SESSION_SECRET: process.env.SESSION_SECRET,
        }),
      },
      max_memory_restart: '500M',
      error_file: 'logs/err.log',
      out_file: 'logs/out.log',
      time: true,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_restarts: 10,
      restart_delay: 4000,
    },
  ],
};
