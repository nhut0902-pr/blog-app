const { Pool } = require('pg');
require('dotenv').config();

// Database connection configuration - use environment variable or default
let connectionString = process.env.DATABASE_URL || 
  'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Fix malformed connection string (remove extra psql prefix if present)
if (connectionString.startsWith("psql '")) {
  console.log('Fixing malformed DATABASE_URL - removing psql prefix');
  connectionString = connectionString.substring(6, connectionString.length - 1); // Remove "psql '" and trailing "'"
}

console.log('Testing database connection...');
console.log('Using connection string (first 50 chars):', connectionString.substring(0, 50) + '...');

const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function testConnection() {
  try {
    console.log('Attempting to connect to database...');
    
    // Test connection
    const result = await pool.query('SELECT NOW() as time');
    console.log('Database connection successful:', result.rows[0]);
    
    // Test posts table
    const postsResult = await pool.query('SELECT COUNT(*) as count FROM posts');
    console.log('Posts table count:', postsResult.rows[0]);
    
    // Test users table
    const usersResult = await pool.query('SELECT COUNT(*) as count FROM users');
    console.log('Users table count:', usersResult.rows[0]);
    
  } catch (err) {
    console.error('Database test failed:', err);
    
    // Try with the other connection string
    console.log('Trying alternative connection string...');
    const altConnectionString = 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
    
    const altPool = new Pool({
      connectionString: altConnectionString,
      ssl: {
        rejectUnauthorized: false
      }
    });
    
    try {
      const altResult = await altPool.query('SELECT NOW() as time');
      console.log('Alternative database connection successful:', altResult.rows[0]);
    } catch (altErr) {
      console.error('Alternative database test also failed:', altErr);
    } finally {
      await altPool.end();
    }
  } finally {
    await pool.end();
  }
}

testConnection();