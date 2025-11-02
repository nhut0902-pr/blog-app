const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

async function testCreateComment() {
  try {
    console.log('Testing comment creation...');
    
    // Test creating a comment
    const queryText = 'INSERT INTO comments(post_id, user_id, content) VALUES($1, $2, $3) RETURNING *';
    const values = [1, 1, 'This is a test comment'];
    
    const result = await pool.query(queryText, values);
    console.log('Comment created successfully:', result.rows[0]);
    
    // Also test getting username
    const userResult = await pool.query('SELECT username FROM users WHERE id = $1', [1]);
    console.log('User found:', userResult.rows[0]);
  } catch (error) {
    console.error('Error creating comment:', error);
  } finally {
    await pool.end();
  }
}

testCreateComment();