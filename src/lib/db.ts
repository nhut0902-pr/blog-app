import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Log environment information for debugging
console.log('Initializing database connection...');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DATABASE_URL from env:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');

// Use the new database connection string as default
const defaultConnectionString = 'postgresql://neondb_owner:npg_wuAst6FW8QJq@ep-muddy-poetry-a1ipx2pr-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Database connection configuration - prioritize environment variable but validate it
let connectionString = process.env.DATABASE_URL || defaultConnectionString;

// Validate the connection string to prevent "base" hostname issues
if (connectionString && connectionString.includes('base') && !connectionString.includes('neondb')) {
  console.warn('Warning: DATABASE_URL appears to be invalid (contains "base"), using default connection string');
  connectionString = defaultConnectionString;
}

console.log('Using connection string host:', connectionString.split('@')[1]?.split('/')[0] || 'UNKNOWN');

const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

console.log('Database pool created');

// Test the connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error:', err.stack);
  } else {
    console.log('Database connected successfully');
  }
});

// Handle pool errors
pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
});

export const query = (text: string, params?: any[]) => {
  console.log('Executing query:', text.substring(0, 100) + '...', params || []);
  return pool.query(text, params);
};

export default pool;