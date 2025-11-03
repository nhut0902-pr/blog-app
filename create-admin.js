const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Database connection configuration - use environment variable or default
const connectionString = process.env.DATABASE_URL || 
  'postgresql://neondb_owner:npg_wuAst6FW8Jq@ep-muddy-poetry-a1ipx2pr-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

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
  } finally {
    await pool.end();
  }
}

// Run the function
createAdminUser();