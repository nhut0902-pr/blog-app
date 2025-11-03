const { Pool } = require('pg');
const bcrypt = require('bcrypt');

// Database connection configuration with the new connection string
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_wuAst6FW8QJq@ep-muddy-poetry-a1ipx2pr-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

async function createAdminUser() {
  try {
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