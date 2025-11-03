import { NextRequest } from 'next/server';
import { put } from '@vercel/blob';

export async function POST(request: NextRequest) {
  try {
    // Get the form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // Check if BLOB_READ_WRITE_TOKEN is set
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error('BLOB_READ_WRITE_TOKEN is not set. Vercel Blob storage is not configured.');
      return Response.json(
        { 
          error: 'File upload service is not configured. Please contact the administrator to set up Vercel Blob storage.',
          message: 'Vercel Blob storage requires a BLOB_READ_WRITE_TOKEN to be configured in the environment variables.'
        },
        { status: 500 }
      );
    }

    // Upload file to Vercel Blob
    const blob = await put(file.name, file, {
      access: 'public',
    });

    // Return the URL where the file can be accessed
    return Response.json({ url: blob.url }, { status: 200 });
  } catch (error) {
    console.error('Upload error:', error);
    // Check if it's a specific Vercel Blob access error
    if ((error as Error).message.includes('Access denied')) {
      return Response.json(
        { 
          error: 'File upload service access denied. Please contact the administrator to configure Vercel Blob storage properly.',
          message: 'Vercel Blob storage requires a valid BLOB_READ_WRITE_TOKEN to be configured in the environment variables.'
        },
        { status: 500 }
      );
    }
    
    return Response.json(
      { error: 'Failed to upload file: ' + (error as Error).message },
      { status: 500 }
    );
  }
}