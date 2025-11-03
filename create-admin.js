const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Database connection configuration - use environment variable or default
let connectionString = process.env.DATABASE_URL || 
  'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Fix malformed connection string (remove extra psql prefix if present)
if (connectionString.startsWith("psql '")) {
  console.log('Fixing malformed DATABASE_URL - removing psql prefix');
  connectionString = connectionString.substring(6, connectionString.length - 1); // Remove "psql '" and trailing "'"
}

const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function createAdminUser() {
  try {
    console.log('Creating admin user...');
    console.log('Using connection string (first 50 chars):', connectionString.substring(0, 50) + '...');
    
    // Check if admin user already exists
    const checkQuery = 'SELECT * FROM users WHERE username = $1';
    const checkResult = await pool.query(checkQuery, ['admin']);
    
    if (checkResult.rows.length > 0) {
      console.log('Admin user already exists:', checkResult.rows[0].id);
      return;
    }
    
    // Hash the password
    const saltRounds = 10;
    const plainPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
    
    // Create admin user
    const queryText = 'INSERT INTO users(username, email, password) VALUES($1, $2, $3) RETURNING *';
    const values = ['admin', 'admin@example.com', hashedPassword];
    
    const result = await pool.query(queryText, values);
    console.log('Admin user created successfully:', result.rows[0]);
  } catch (err) {
    console.error('Error creating admin user:', err);
    // Don't fail the process if there's an error
  } finally {
    await pool.end();
  }
}

// Run the function
createAdminUser();