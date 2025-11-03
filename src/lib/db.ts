import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

console.log('Initializing database connection...');
console.log('DATABASE_URL set:', !!process.env.DATABASE_URL);

// Database connection configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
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
  console.log('Executing query:', text, params || []);
  return pool.query(text, params);
};

export default pool;