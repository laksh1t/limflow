const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

process.env.NODE_ENV = 'test';
process.env.PORT = '3100';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.DATABASE_URL =
  'postgresql://limflow_test:limflow_test@localhost:5433/limflow_test?schema=public';

const envTestPath = path.resolve(__dirname, '..', '..', '.env.test');
if (fs.existsSync(envTestPath)) {
  dotenv.config({ path: envTestPath, override: true, quiet: true });
}

const databaseUrl = process.env.DATABASE_URL || '';
const lowerDatabaseUrl = databaseUrl.toLowerCase();

let hostname;
try {
  hostname = new URL(databaseUrl).hostname.toLowerCase();
} catch (err) {
  throw new Error(
    `Refusing to run tests: DATABASE_URL is not a valid URL ("${databaseUrl}"). ` +
      'It must point to a local test database on localhost or 127.0.0.1.'
  );
}

const isLocalDatabase = hostname === 'localhost' || hostname === '127.0.0.1';

if (!isLocalDatabase || lowerDatabaseUrl.includes('neon')) {
  throw new Error(
    `Refusing to run tests: DATABASE_URL must point to a local test database ` +
      `(localhost or 127.0.0.1) and must not contain "neon". Got host "${hostname}". ` +
      'Integration tests will WIPE this database, so production/Neon is never allowed.'
  );
}
