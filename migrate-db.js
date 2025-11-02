const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_B80dMqbuKsNf@ep-muddy-firefly-a1ee9oxb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  }
});

// Create tags table
const createTagsTable = `
  CREATE TABLE IF NOT EXISTS tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

// Create post_tags table (many-to-many relationship)
const createPostTagsTable = `
  CREATE TABLE IF NOT EXISTS post_tags (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, tag_id)
  )
`;

// Add image_url column to posts table
const addImageUrlToPosts = `
  ALTER TABLE posts 
  ADD COLUMN IF NOT EXISTS image_url TEXT
`;

// Create comments table
const createCommentsTable = `
  CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE, -- For replies
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

// Add parent_id column to existing comments table if it doesn't exist
const addParentIdToComments = `
  ALTER TABLE comments 
  ADD COLUMN IF NOT EXISTS parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE
`;

// Create likes table
const createLikesTable = `
  CREATE TABLE IF NOT EXISTS likes (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, user_id)
  )
`;

// Create notifications table
const createNotificationsTable = `
  CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- 'comment' or 'like'
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    comment_id INTEGER REFERENCES comments(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

async function migrateDatabase() {
  try {
    console.log('Running database migrations...');
    
    // Create tags table
    await pool.query(createTagsTable);
    console.log('Tags table created or already exists');
    
    // Create post_tags table
    await pool.query(createPostTagsTable);
    console.log('Post_tags table created or already exists');
    
    // Add image_url column to posts table
    await pool.query(addImageUrlToPosts);
    console.log('Image_url column added to posts table');
    
    // Create comments table
    await pool.query(createCommentsTable);
    console.log('Comments table created or already exists');
    
    // Add parent_id column to comments table if it doesn't exist
    await pool.query(addParentIdToComments);
    console.log('Parent_id column added to comments table if it did not exist');
    
    // Create likes table
    await pool.query(createLikesTable);
    console.log('Likes table created or already exists');
    
    // Create notifications table
    await pool.query(createNotificationsTable);
    console.log('Notifications table created or already exists');
    
    console.log('Database migrations complete!');
  } catch (err) {
    console.error('Database migration failed:', err);
  } finally {
    await pool.end();
  }
}

// Run migration
migrateDatabase();