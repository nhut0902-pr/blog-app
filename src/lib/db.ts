import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Log environment information for debugging
console.log('Initializing database connection...');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DATABASE_URL from env:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');

// Use environment variable or default connection string
let connectionString = process.env.DATABASE_URL || 
  'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Fix malformed connection string (remove extra psql prefix if present)
if (connectionString.startsWith("psql '")) {
  console.log('Fixing malformed DATABASE_URL - removing psql prefix');
  connectionString = connectionString.substring(6, connectionString.length - 1); // Remove "psql '" and trailing "'"
  console.log('Fixed connection string (first 50 chars):', connectionString.substring(0, 50) + '...');
}

console.log('Using connection string (first 50 chars):', connectionString.substring(0, 50) + '...');

// Validate the connection string format
if (!connectionString.startsWith('postgresql://')) {
  console.error('Invalid DATABASE_URL format. Expected postgresql://, got:', connectionString.substring(0, 50) + '...');
  // Fallback to default connection string
  connectionString = 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
  console.log('Using fallback connection string (first 50 chars):', connectionString.substring(0, 50) + '...');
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
  if (params) {
    console.log('Query params (first 50 chars each):', params.map(p => 
      typeof p === 'string' ? p.substring(0, 50) + (p.length > 50 ? '...' : '') : p
    ));
  }
  return pool.query(text, params);
};

export default pool;