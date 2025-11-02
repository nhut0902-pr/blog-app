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
    console.log('Checking table structures...');
    
    // Check comments table structure
    const commentsStructure = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'comments' 
      ORDER BY ordinal_position
    `);
    
    console.log('Comments table structure:');
    console.table(commentsStructure.rows);
    
    // Check if parent_id column exists
    const parentIdExists = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'comments' AND column_name = 'parent_id'
    `);
    
    console.log('Parent ID column exists:', parentIdExists.rows.length > 0);
    
    // Try to insert a comment with parent_id
    try {
      const testInsert = await pool.query(
        'INSERT INTO comments(post_id, user_id, parent_id, content) VALUES($1, $2, $3, $4) RETURNING *',
        [1, 1, null, 'Test comment with parent_id']
      );
      console.log('Insert with parent_id successful:', testInsert.rows[0]);
      
      // Clean up
      await pool.query('DELETE FROM comments WHERE id = $1', [testInsert.rows[0].id]);
    } catch (insertError) {
      console.error('Insert with parent_id failed:', insertError.message);
    }
    
  } catch (error) {
    console.error('Error checking tables:', error);
  } finally {
    await pool.end();
  }
}

checkTables();