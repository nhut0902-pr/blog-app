import { query } from './db';

// Post interface
export interface Post {
  id?: number;
  title: string;
  content: string;
  author_id: number;
  image_url?: string;
  created_at?: Date;
  updated_at?: Date;
}

// Tag interface
export interface Tag {
  id?: number;
  name: string;
  created_at?: Date;
}

// Comment interface
export interface Comment {
  id?: number;
  post_id: number;
  user_id: number;
  parent_id?: number; // For replies
  content: string;
  username?: string;
  created_at?: Date;
  updated_at?: Date;
}

// Like interface
export interface Like {
  id?: number;
  post_id: number;
  user_id: number;
  created_at?: Date;
}

// Notification interface
export interface Notification {
  id?: number;
  user_id: number;
  type: 'comment' | 'like';
  post_id: number;
  comment_id?: number;
  message: string;
  is_read: boolean;
  created_at?: Date;
}

// Stats interface
export interface AdminStats {
  total_posts: number;
  total_comments: number;
  total_likes: number;
  total_users: number;
  recent_posts: Post[];
  recent_comments: Comment[];
}

// Create posts table if it doesn't exist
export const createPostsTable = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      author_id INTEGER REFERENCES users(id),
      image_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  try {
    await query(queryText);
    console.log('Posts table ready');
  } catch (err) {
    console.error('Error creating posts table:', err);
  }
};

// Create tags table if it doesn't exist
export const createTagsTable = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS tags (
      id SERIAL PRIMARY KEY,
      name VARCHAR(50) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  try {
    await query(queryText);
    console.log('Tags table ready');
  } catch (err) {
    console.error('Error creating tags table:', err);
  }
};

// Create post_tags table if it doesn't exist
export const createPostTagsTable = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS post_tags (
      id SERIAL PRIMARY KEY,
      post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
      tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(post_id, tag_id)
    )
  `;
  
  try {
    await query(queryText);
    console.log('Post_tags table ready');
  } catch (err) {
    console.error('Error creating post_tags table:', err);
  }
};

// Create comments table if it doesn't exist
export const createCommentsTable = async () => {
  const queryText = `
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
  
  try {
    await query(queryText);
    console.log('Comments table ready');
  } catch (err) {
    console.error('Error creating comments table:', err);
  }
};

// Create likes table if it doesn't exist
export const createLikesTable = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS likes (
      id SERIAL PRIMARY KEY,
      post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(post_id, user_id)
    )
  `;
  
  try {
    await query(queryText);
    console.log('Likes table ready');
  } catch (err) {
    console.error('Error creating likes table:', err);
  }
};

// Create notifications table
export const createNotificationsTable = async () => {
  const queryText = `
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
  
  try {
    await query(queryText);
    console.log('Notifications table ready');
  } catch (err) {
    console.error('Error creating notifications table:', err);
  }
};

// Create a new post
export const createPost = async (postData: Omit<Post, 'id' | 'created_at' | 'updated_at'>) => {
  const { title, content, author_id, image_url } = postData;
  
  console.log('Creating post with data:', { 
    title: title.substring(0, 50) + '...',
    contentLength: content.length,
    author_id, 
    hasImage: !!image_url 
  });
  
  const queryText = 'INSERT INTO posts(title, content, author_id, image_url) VALUES($1, $2, $3, $4) RETURNING *';
  const values = [title, content, author_id, image_url];
  
  try {
    console.log('Executing post creation query with values:', values.map((v, i) => `$${i+1}: ${typeof v === 'string' ? v.substring(0, 50) + '...' : v}`));
    const result = await query(queryText, values);
    console.log('Post created successfully:', result.rows[0].id);
    return result.rows[0];
  } catch (err) {
    console.error('Error creating post in database:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown database error';
    const errorStack = err instanceof Error ? err.stack : 'No stack trace available';
    
    console.error('Full database error stack:', errorStack);
    
    // Provide more specific error handling for connection issues
    if (errorMessage.includes('getaddrinfo ENOTFOUND') || errorMessage.includes('Cannot connect to database server')) {
      throw new Error('Database connection failed: Cannot connect to database server. Please check your DATABASE_URL environment variable.');
    }
    
    throw new Error('Database error: ' + errorMessage);
  }
};

// Get all posts with author info
export const getAllPosts = async () => {
  const queryText = `
    SELECT posts.*, users.username as author_name 
    FROM posts 
    JOIN users ON posts.author_id = users.id 
    ORDER BY posts.created_at DESC
  `;
  
  try {
    console.log('Executing getAllPosts query');
    const result = await query(queryText);
    console.log('getAllPosts query returned:', result.rows.length, 'rows');
    return result.rows;
  } catch (err) {
    console.error('Error in getAllPosts:', err);
    throw new Error('Database error while fetching posts: ' + (err as Error).message);
  }
};

// Get post by ID with author info
export const getPostById = async (id: number) => {
  console.log('Getting post by ID:', id);
  const queryText = `
    SELECT posts.*, users.username as author_name 
    FROM posts 
    JOIN users ON posts.author_id = users.id 
    WHERE posts.id = $1
  `;
  const values = [id];
  
  try {
    console.log('Executing getPostById query with ID:', id);
    const result = await query(queryText, values);
    console.log('getPostById query returned:', result.rows.length, 'rows');
    return result.rows[0];
  } catch (err) {
    console.error('Error in getPostById:', err);
    throw new Error('Database error while fetching post: ' + (err as Error).message);
  }
};

// Update a post
export const updatePost = async (id: number, postData: Partial<Omit<Post, 'id' | 'author_id' | 'created_at' | 'updated_at'>>) => {
  const { title, content, image_url } = postData;
  
  const queryText = 'UPDATE posts SET title = $1, content = $2, image_url = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *';
  const values = [title, content, image_url, id];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Delete a post
export const deletePost = async (id: number) => {
  const queryText = 'DELETE FROM posts WHERE id = $1 RETURNING *';
  const values = [id];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Create a new tag
export const createTag = async (tagData: Omit<Tag, 'id' | 'created_at'>) => {
  const { name } = tagData;
  
  const queryText = 'INSERT INTO tags(name) VALUES($1) ON CONFLICT (name) DO NOTHING RETURNING *';
  const values = [name];
  
  try {
    const result = await query(queryText, values);
    // If no rows returned, the tag already exists, so we need to fetch it
    if (result.rows.length === 0) {
      const existingTag = await query('SELECT * FROM tags WHERE name = $1', [name]);
      return existingTag.rows[0];
    }
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Get tags for a post
export const getPostTags = async (postId: number) => {
  const queryText = `
    SELECT t.* 
    FROM tags t
    JOIN post_tags pt ON t.id = pt.tag_id
    WHERE pt.post_id = $1
  `;
  const values = [postId];
  
  try {
    const result = await query(queryText, values);
    return result.rows;
  } catch (err) {
    throw err;
  }
};

// Add tag to post
export const addTagToPost = async (postId: number, tagId: number) => {
  const queryText = 'INSERT INTO post_tags(post_id, tag_id) VALUES($1, $2) ON CONFLICT (post_id, tag_id) DO NOTHING RETURNING *';
  const values = [postId, tagId];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Create a new comment
export const createComment = async (commentData: Omit<Comment, 'id' | 'created_at' | 'updated_at' | 'username'>) => {
  const { post_id, user_id, parent_id, content } = commentData;
  
  const queryText = 'INSERT INTO comments(post_id, user_id, parent_id, content) VALUES($1, $2, $3, $4) RETURNING *';
  const values = [post_id, user_id, parent_id, content];
  
  try {
    const result = await query(queryText, values);
    // Get the username for the comment
    const userResult = await query('SELECT username FROM users WHERE id = $1', [user_id]);
    
    // Check if user exists
    if (userResult.rows.length === 0) {
      throw new Error('User not found');
    }
    
    return {
      ...result.rows[0],
      username: userResult.rows[0].username
    };
  } catch (err) {
    throw err;
  }
};

// Get comments for a post (including replies)
export const getPostComments = async (postId: number) => {
  const queryText = `
    SELECT c.*, u.username, p.username as parent_username
    FROM comments c
    JOIN users u ON c.user_id = u.id
    LEFT JOIN comments pc ON c.parent_id = pc.id
    LEFT JOIN users p ON pc.user_id = p.id
    WHERE c.post_id = $1
    ORDER BY c.created_at ASC
  `;
  const values = [postId];
  
  try {
    const result = await query(queryText, values);
    return result.rows;
  } catch (err) {
    throw err;
  }
};

// Create a like
export const createLike = async (likeData: Omit<Like, 'id' | 'created_at'>) => {
  const { post_id, user_id } = likeData;
  
  const queryText = 'INSERT INTO likes(post_id, user_id) VALUES($1, $2) ON CONFLICT (post_id, user_id) DO NOTHING RETURNING *';
  const values = [post_id, user_id];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Remove a like
export const removeLike = async (postId: number, userId: number) => {
  const queryText = 'DELETE FROM likes WHERE post_id = $1 AND user_id = $2 RETURNING *';
  const values = [postId, userId];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Get like count for a post
export const getPostLikeCount = async (postId: number) => {
  const queryText = 'SELECT COUNT(*) as count FROM likes WHERE post_id = $1';
  const values = [postId];
  
  try {
    const result = await query(queryText, values);
    return parseInt(result.rows[0].count);
  } catch (err) {
    throw err;
  }
};

// Check if user liked a post
export const userLikedPost = async (postId: number, userId: number) => {
  const queryText = 'SELECT 1 FROM likes WHERE post_id = $1 AND user_id = $2';
  const values = [postId, userId];
  
  try {
    const result = await query(queryText, values);
    return result.rows.length > 0;
  } catch (err) {
    throw err;
  }
};

// Create a notification
export const createNotification = async (notificationData: Omit<Notification, 'id' | 'is_read' | 'created_at'>) => {
  const { user_id, type, post_id, comment_id, message } = notificationData;
  
  const queryText = 'INSERT INTO notifications(user_id, type, post_id, comment_id, message) VALUES($1, $2, $3, $4, $5) RETURNING *';
  const values = [user_id, type, post_id, comment_id, message];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Get unread notifications for a user
export const getUnreadNotifications = async (userId: number) => {
  const queryText = 'SELECT * FROM notifications WHERE user_id = $1 AND is_read = FALSE ORDER BY created_at DESC';
  const values = [userId];
  
  try {
    const result = await query(queryText, values);
    return result.rows;
  } catch (err) {
    throw err;
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId: number) => {
  const queryText = 'UPDATE notifications SET is_read = TRUE WHERE id = $1 RETURNING *';
  const values = [notificationId];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Get admin statistics
export const getAdminStats = async () => {
  try {
    // Get total counts
    const totalPosts = await query('SELECT COUNT(*) as count FROM posts');
    const totalComments = await query('SELECT COUNT(*) as count FROM comments');
    const totalLikes = await query('SELECT COUNT(*) as count FROM likes');
    const totalUsers = await query('SELECT COUNT(*) as count FROM users');
    
    // Get recent posts
    const recentPosts = await query('SELECT * FROM posts ORDER BY created_at DESC LIMIT 5');
    
    // Get recent comments
    const recentComments = await query(`
      SELECT c.*, u.username, p.title as post_title
      FROM comments c
      JOIN users u ON c.user_id = u.id
      JOIN posts p ON c.post_id = p.id
      ORDER BY c.created_at DESC
      LIMIT 5
    `);
    
    return {
      total_posts: parseInt(totalPosts.rows[0].count),
      total_comments: parseInt(totalComments.rows[0].count),
      total_likes: parseInt(totalLikes.rows[0].count),
      total_users: parseInt(totalUsers.rows[0].count),
      recent_posts: recentPosts.rows,
      recent_comments: recentComments.rows
    };
  } catch (err) {
    throw err;
  }
};