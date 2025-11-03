const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

async function checkTables() {
  try {
    console.log('Checking database structure...');
    
    // Check users table
    const usersResult = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `);
    console.log('Users table structure:');
    console.table(usersResult.rows);
    
    // Check posts table
    const postsResult = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'posts'
      ORDER BY ordinal_position
    `);
    console.log('Posts table structure:');
    console.table(postsResult.rows);
    
    // Check comments table
    const commentsResult = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'comments'
      ORDER BY ordinal_position
    `);
    console.log('Comments table structure:');
    console.table(commentsResult.rows);
    
    // Check if parent_id column exists
    const parentIdExists = await pool.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'comments' AND column_name = 'parent_id'
    `);
    console.log('Parent ID column exists:', parentIdExists.rows.length > 0);
    
    // Insert a test comment to verify parent_id works
    const testInsert = await pool.query(`
      INSERT INTO comments (post_id, user_id, content)
      VALUES (1, 1, 'Test comment')
      RETURNING *
    `);
    console.log('Insert with parent_id successful:', testInsert.rows[0]);
    
    // Clean up test comment
    await pool.query('DELETE FROM comments WHERE id = $1', [testInsert.rows[0].id]);
    
  } catch (err) {
    console.error('Error checking tables:', err);
  } finally {
    await pool.end();
  }
}

// Run check
checkTables();