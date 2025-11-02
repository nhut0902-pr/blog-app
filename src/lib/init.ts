import { createUsersTable } from './user';
import { createPostsTable } from './post';
import pool from './db';

const init = async () => {
  try {
    console.log('Initializing database...');
    await createUsersTable();
    await createPostsTable();
    console.log('Database initialization complete!');
    
    // Close the pool after initialization
    await pool.end();
  } catch (err) {
    console.error('Database initialization failed:', err);
    await pool.end();
  }
};

// Run initialization if this file is executed directly
if (require.main === module) {
  init();
}

export default init;