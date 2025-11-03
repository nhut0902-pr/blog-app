import { NextResponse } from 'next/server';
import { createPost, getAllPosts, deletePost, getPostById } from '@/lib/post';
import { findUserByUsername } from '@/lib/user';

// Get all posts or a single post by ID
export async function GET(request: Request) {
  try {
    console.log('GET /api/posts called');
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      console.log('Fetching post by ID:', id);
      // Get a single post by ID
      const post = await getPostById(parseInt(id));
      if (!post) {
        console.log('Post not found for ID:', id);
        return NextResponse.json(
          { error: 'Post not found' },
          { status: 404 }
        );
      }
      console.log('Post found:', post.id);
      return NextResponse.json(post, { status: 200 });
    } else {
      console.log('Fetching all posts');
      // Get all posts
      const posts = await getAllPosts();
      console.log('Posts fetched:', posts.length);
      return NextResponse.json(posts, { status: 200 });
    }
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

// Create a new post
export async function POST(request: Request) {
  try {
    console.log('POST /api/posts called');
    
    // Log the request details
    console.log('Request headers:', Object.fromEntries(request.headers));
    
    // Try to parse the request body
    let requestData;
    try {
      const contentType = request.headers.get('content-type');
      console.log('Content-Type header:', contentType);
      
      if (!contentType || !contentType.includes('application/json')) {
        console.log('Invalid Content-Type. Expected application/json, got:', contentType);
        return NextResponse.json(
          { 
            error: 'Invalid Content-Type. Expected application/json, got: ' + contentType,
            details: 'Make sure to set the Content-Type header to application/json'
          },
          { status: 400 }
        );
      }
      
      const text = await request.text();
      console.log('Request body text (first 200 chars):', text.substring(0, 200));
      
      if (!text) {
        console.log('Empty request body');
        return NextResponse.json(
          { error: 'Empty request body' },
          { status: 400 }
        );
      }
      
      requestData = JSON.parse(text);
      console.log('Request data parsed successfully:', { 
        title: requestData.title?.substring(0, 50),
        contentLength: requestData.content?.length,
        authorUsername: requestData.authorUsername,
        image_url: !!requestData.image_url 
      });
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return NextResponse.json(
        { 
          error: 'Invalid request body: ' + (parseError as Error).message,
          details: 'The request body must be valid JSON'
        },
        { status: 400 }
      );
    }
    
    const { title, content, authorUsername, image_url } = requestData;

    // Validate input
    if (!title || !content) {
      console.log('Validation failed: Title and content are required');
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    let authorId = 1; // Default to admin user ID
    console.log('Using default author ID:', authorId);
    
    // If authorUsername is provided, try to find that user
    if (authorUsername) {
      console.log('Looking for author:', authorUsername);
      try {
        const author = await findUserByUsername(authorUsername);
        if (author) {
          authorId = author.id;
          console.log('Author found with ID:', authorId);
        } else {
          console.warn(`Author with username ${authorUsername} not found, using default admin user`);
        }
      } catch (authorError) {
        console.error('Error finding author:', authorError);
        console.warn(`Failed to find author ${authorUsername}, using default admin user`);
      }
    }

    // Validate that authorId is a valid number
    if (!authorId || isNaN(authorId)) {
      console.error('Invalid author ID:', authorId);
      return NextResponse.json(
        { error: 'Invalid author ID' },
        { status: 400 }
      );
    }

    console.log('Creating post with data:', { 
      title: title.substring(0, 50) + '...',
      contentLength: content.length,
      author_id: authorId, 
      hasImage: !!image_url 
    });
    
    // Create the post
    const newPost = await createPost({
      title,
      content,
      author_id: authorId,
      image_url
    });
    
    console.log('Post created successfully:', newPost.id);
    return NextResponse.json(newPost, { status: 201 });
  } catch (error) {
    console.error('Error creating post:', error);
    // Provide more detailed error information
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : 'No stack trace available';
    
    console.error('Full error stack:', errorStack);
    
    const isDatabaseError = errorMessage.includes('Database connection failed') || errorMessage.includes('getaddrinfo ENOTFOUND');
    
    return NextResponse.json(
      { 
        error: 'Failed to create post: ' + errorMessage,
        details: isDatabaseError 
          ? 'Database connection failed. Please verify your DATABASE_URL environment variable is correctly set in Vercel.' 
          : undefined,
        stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}

// Delete a post
export async function DELETE(request: Request) {
  try {
    console.log('DELETE /api/posts called');
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      console.log('Validation failed: Post ID is required');
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      );
    }

    console.log('Deleting post with ID:', id);
    const deletedPost = await deletePost(parseInt(id));
    
    if (!deletedPost) {
      console.log('Post not found for deletion:', id);
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    console.log('Post deleted successfully:', deletedPost.id);
    return NextResponse.json(
      { message: 'Post deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting post:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : 'No stack trace available';
    
    console.error('Full error stack:', errorStack);
    
    return NextResponse.json(
      { 
        error: 'Failed to delete post: ' + errorMessage,
        stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}