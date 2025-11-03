import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    console.log('Testing database connection from API endpoint...');
    
    // Test connection
    const result = await query('SELECT NOW() as time');
    console.log('Database connection successful:', result.rows[0]);
    
    return NextResponse.json({
      message: 'Database connection test successful',
      time: result.rows[0].time
    });
  } catch (error) {
    console.error('Database connection test failed:', error);
    return NextResponse.json(
      { 
        error: 'Database connection test failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}