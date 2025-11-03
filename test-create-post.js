const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

async function testCreatePost() {
  try {
    console.log('Testing post creation...');
    
    // Create a test post
    const queryText = 'INSERT INTO posts(title, content, author_id, image_url) VALUES($1, $2, $3, $4) RETURNING *';
    const values = ['Test Post', 'This is a test post content', 1, null];
    
    const result = await pool.query(queryText, values);
    console.log('Post created successfully:', result.rows[0]);
    
    // Clean up - delete the test post
    await pool.query('DELETE FROM posts WHERE id = $1', [result.rows[0].id]);
    console.log('Test post cleaned up');
    
  } catch (err) {
    console.error('Post creation test failed:', err);
  } finally {
    await pool.end();
  }
}

testCreatePost();