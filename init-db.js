const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

// Create users table
const createUsersTable = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

// Create posts table
const createPostsTable = `
  CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

async function initDatabase() {
  try {
    console.log('Initializing database...');
    
    // Create users table
    await pool.query(createUsersTable);
    console.log('Users table created or already exists');
    
    // Create posts table
    await pool.query(createPostsTable);
    console.log('Posts table created or already exists');
    
    console.log('Database initialization complete!');
  } catch (err) {
    console.error('Database initialization failed:', err);
  } finally {
    await pool.end();
  }
}

// Run initialization
initDatabase();