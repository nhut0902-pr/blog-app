import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Log environment information for debugging
console.log('Initializing database connection...');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DATABASE_URL from env:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');

// Use environment variable or default connection string
const connectionString = process.env.DATABASE_URL || 
  'postgresql://neondb_owner:npg_wuAst6FW8Jq@ep-muddy-poetry-a1ipx2pr-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

console.log('Using connection string (first 50 chars):', connectionString.substring(0, 50) + '...');

// Validate the connection string format
if (!connectionString.startsWith('postgresql://')) {
  console.error('Invalid DATABASE_URL format. Expected postgresql://, got:', connectionString.substring(0, 50) + '...');
}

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
  // Log query for debugging (but not the full content for security)
  console.log('Executing query:', text.substring(0, 100) + '...', params ? `${params.length} params` : 'no params');
  return pool.query(text, params);
};

export default pool;