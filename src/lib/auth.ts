// Simple authentication utility
const ADMIN_PASSWORD = 'admin123';
const USER_PASSWORD = 'user123';

export const authenticateAdmin = (password: string): boolean => {
  return password === ADMIN_PASSWORD;
};

export const authenticateUser = (password: string): boolean => {
  return password === USER_PASSWORD;
};