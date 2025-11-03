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
  
  console.log('Creating user with data:', { username, email });
  
  try {
    // Hash the password
    console.log('Hashing password...');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('Password hashed successfully');

    const queryText = 'INSERT INTO users(username, email, password) VALUES($1, $2, $3) RETURNING *';
    const values = [username, email, hashedPassword];
    
    console.log('Executing user creation query');
    const result = await query(queryText, values);
    console.log('User created successfully:', result.rows[0].id);
    return result.rows[0];
  } catch (err) {
    console.error('Error creating user:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown database error';
    const errorStack = err instanceof Error ? err.stack : 'No stack trace available';
    
    console.error('Full database error stack:', errorStack);
    
    throw new Error('Database error while creating user: ' + errorMessage);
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
  console.log('Finding user by email:', email);
  const queryText = 'SELECT * FROM users WHERE email = $1';
  const values = [email];
  
  try {
    const result = await query(queryText, values);
    console.log('Email lookup result:', result.rows[0]);
    return result.rows[0];
  } catch (err) {
    console.error('Error finding user by email:', err);
    throw new Error('Database error while finding user by email: ' + (err as Error).message);
  }
};

// Verify user password
export const verifyPassword = async (password: string, hashedPassword: string) => {
  return await bcrypt.compare(password, hashedPassword);
};