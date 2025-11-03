import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Log environment information for debugging
console.log('Initializing database connection...');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DATABASE_URL from env:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');
console.log('DATABASE_URL value (first 50 chars):', process.env.DATABASE_URL ? process.env.DATABASE_URL.substring(0, 50) + '...' : 'N/A');

// Database connection configuration
const defaultConnectionString = 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Use the environment variable if set, otherwise use the default
const connectionString = process.env.DATABASE_URL || defaultConnectionString;

console.log('Using connection string (first 50 chars):', connectionString.substring(0, 50) + '...');

// Check if the connection string looks valid
if (connectionString === defaultConnectionString) {
  console.log('Using default connection string');
} else {
  // Basic validation - check if it starts with postgresql://
  if (!connectionString.startsWith('postgresql://')) {
    console.error('Invalid DATABASE_URL format:', connectionString);
  }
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
  console.log('Executing query:', text.substring(0, 100) + '...', params || []);
  return pool.query(text, params);
};

export default pool;