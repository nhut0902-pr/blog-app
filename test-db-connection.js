const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test connection
    const result = await pool.query('SELECT NOW()');
    console.log('Database connection successful:', result.rows[0]);
    
    // Test users table
    const usersResult = await pool.query('SELECT COUNT(*) FROM users');
    console.log('Users table count:', usersResult.rows[0]);
    
    // Test posts table
    const postsResult = await pool.query('SELECT COUNT(*) FROM posts');
    console.log('Posts table count:', postsResult.rows[0]);
    
  } catch (err) {
    console.error('Database test failed:', err);
  } finally {
    await pool.end();
  }
}

testConnection();