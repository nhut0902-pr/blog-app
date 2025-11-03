import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    console.log('Testing database connection...');
    
    // Test connection
    const result = await query('SELECT NOW()');
    console.log('Database connection successful:', result.rows[0]);
    
    // Test users table
    const usersResult = await query('SELECT COUNT(*) FROM users');
    console.log('Users table count:', usersResult.rows[0]);
    
    // Test posts table
    const postsResult = await query('SELECT COUNT(*) FROM posts');
    console.log('Posts table count:', postsResult.rows[0]);
    
    return NextResponse.json({
      message: 'Database connection test successful',
      time: result.rows[0],
      usersCount: usersResult.rows[0],
      postsCount: postsResult.rows[0]
    });
  } catch (error) {
    console.error('Database test failed:', error);
    return NextResponse.json(
      { error: 'Database test failed: ' + (error as Error).message },
      { status: 500 }
    );
  }
}