import { query } from './db';
import bcrypt from 'bcrypt';

// User interface
export interface User {
  id?: number;
  username: string;
  email: string;
  password: string;
  created_at?: Date;
}

// Create users table if it doesn't exist
export const createUsersTable = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  try {
    await query(queryText);
    console.log('Users table ready');
  } catch (err) {
    console.error('Error creating users table:', err);
  }
};

// Create a new user
export const createUser = async (userData: Omit<User, 'id' | 'created_at'>) => {
  const { username, email, password } = userData;
  
  // Hash the password
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  
  const queryText = 'INSERT INTO users(username, email, password) VALUES($1, $2, $3) RETURNING *';
  const values = [username, email, hashedPassword];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Find user by username
export const findUserByUsername = async (username: string) => {
  console.log('Finding user by username:', username);
  const queryText = 'SELECT * FROM users WHERE username = $1';
  const values = [username];
  
  try {
    const result = await query(queryText, values);
    console.log('User lookup result:', result.rows[0]);
    return result.rows[0];
  } catch (err) {
    console.error('Error finding user by username:', err);
    throw new Error('Database error while finding user: ' + (err as Error).message);
  }
};

// Find user by email
export const findUserByEmail = async (email: string) => {
  const queryText = 'SELECT * FROM users WHERE email = $1';
  const values = [email];
  
  try {
    const result = await query(queryText, values);
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Verify user password
export const verifyPassword = async (password: string, hashedPassword: string) => {
  return await bcrypt.compare(password, hashedPassword);
};