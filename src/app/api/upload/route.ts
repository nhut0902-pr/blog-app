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
      console.error('BLOB_READ_WRITE_TOKEN is not set. Falling back to mock upload.');
      // Return a mock URL for development/testing
      return Response.json({ url: '/uploads/mock-image.jpg' }, { status: 200 });
    }

    // Upload file to Vercel Blob
    const blob = await put(file.name, file, {
      access: 'public',
    });

    // Return the URL where the file can be accessed
    return Response.json({ url: blob.url }, { status: 200 });
  } catch (error) {
    console.error('Upload error:', error);
    // Even if upload fails, we can still create the post without an image
    return Response.json(
      { error: 'Failed to upload file: ' + (error as Error).message },
      { status: 500 }
    );
  }
}