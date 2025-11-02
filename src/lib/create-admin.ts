import { createUser } from './user';

async function createAdminUser() {
  try {
    const adminUser = await createUser({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123' // In a real app, you should use a more secure password
    });
    
    console.log('Admin user created successfully:', adminUser);
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

// Run the function if this file is executed directly
if (require.main === module) {
  createAdminUser();
}

export default createAdminUser;