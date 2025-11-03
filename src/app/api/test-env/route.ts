import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Log environment variables (don't expose sensitive ones)
    const envInfo = {
      DATABASE_URL_SET: !!process.env.DATABASE_URL,
      BLOB_READ_WRITE_TOKEN_SET: !!process.env.BLOB_READ_WRITE_TOKEN,
      JWT_SECRET_SET: !!process.env.JWT_SECRET,
      NODE_ENV: process.env.NODE_ENV,
    };
    
    console.log('Environment variables:', envInfo);
    
    return NextResponse.json({
      message: 'Environment variables check',
      envInfo
    });
  } catch (error) {
    console.error('Error checking environment:', error);
    return NextResponse.json(
      { error: 'Failed to check environment: ' + (error as Error).message },
      { status: 500 }
    );
  }
}