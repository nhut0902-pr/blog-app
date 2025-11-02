const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

async function testCommentInsert() {
  try {
    console.log('Testing comment insertion...');
    
    // First, let's check if we have a user and post
    const userResult = await pool.query('SELECT id FROM users LIMIT 1');
    const postResult = await pool.query('SELECT id FROM posts LIMIT 1');
    
    if (userResult.rows.length === 0 || postResult.rows.length === 0) {
      console.log('No users or posts found in database');
      return;
    }
    
    const userId = userResult.rows[0].id;
    const postId = postResult.rows[0].id;
    
    console.log(`Using user ID: ${userId}, post ID: ${postId}`);
    
    // Test creating a comment
    const queryText = 'INSERT INTO comments(post_id, user_id, content) VALUES($1, $2, $3) RETURNING *';
    const values = [postId, userId, 'This is a test comment from Node.js'];
    
    const result = await pool.query(queryText, values);
    console.log('Comment created successfully:', result.rows[0]);
    
    // Test getting the comment back with username
    const commentQuery = `
      SELECT c.*, u.username
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = $1
    `;
    const commentResult = await pool.query(commentQuery, [result.rows[0].id]);
    console.log('Comment with username:', commentResult.rows[0]);
    
  } catch (error) {
    console.error('Error testing comment insertion:', error);
  } finally {
    await pool.end();
  }
}

testCommentInsert();