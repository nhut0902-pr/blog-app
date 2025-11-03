import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Log environment information
    const databaseUrl = process.env.DATABASE_URL;
    const hasDatabaseUrl = !!databaseUrl;
    const databaseUrlPreview = databaseUrl ? databaseUrl.substring(0, Math.min(100, databaseUrl.length)) + (databaseUrl.length > 100 ? '...' : '') : 'NOT SET';
    
    console.log('Environment Debug Info:');
    console.log('- DATABASE_URL set:', hasDatabaseUrl);
    console.log('- DATABASE_URL value:', databaseUrlPreview);
    console.log('- NODE_ENV:', process.env.NODE_ENV);
    
    // Check if DATABASE_URL contains "base" which would cause the ENOTFOUND error
    const hasBaseInUrl = databaseUrl && databaseUrl.includes('base');
    
    return NextResponse.json({
      message: 'Environment Debug Info',
      env: {
        hasDatabaseUrl,
        databaseUrlPreview: hasDatabaseUrl ? databaseUrlPreview : undefined,
        nodeEnv: process.env.NODE_ENV,
        hasBaseInUrl,
        error: hasBaseInUrl ? 'DATABASE_URL contains "base" which will cause ENOTFOUND error' : undefined
      }
    });
  } catch (error) {
    console.error('Error in debug endpoint:', error);
    return NextResponse.json(
      { error: 'Failed to check environment: ' + (error as Error).message },
      { status: 500 }
    );
  }
}