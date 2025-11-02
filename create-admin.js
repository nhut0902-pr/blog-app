const { Pool } = require('pg');
const bcrypt = require('bcrypt');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

async function createAdminUser() {
  try {
    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('admin123', saltRounds);
    
    // Insert the admin user
    const queryText = 'INSERT INTO users(username, email, password) VALUES($1, $2, $3) RETURNING *';
    const values = ['admin', 'admin@example.com', hashedPassword];
    
    const result = await pool.query(queryText, values);
    console.log('Admin user created successfully:', result.rows[0]);
  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await pool.end();
  }
}

createAdminUser();