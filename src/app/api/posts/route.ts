import { NextResponse } from 'next/server';
import { createPost, getAllPosts, deletePost, getPostById } from '@/lib/post';
import { findUserByUsername } from '@/lib/user';

// Get all posts or a single post by ID
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      // Get a single post by ID
      const post = await getPostById(parseInt(id));
      if (!post) {
        return NextResponse.json(
          { error: 'Post not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(post, { status: 200 });
    } else {
      // Get all posts
      const posts = await getAllPosts();
      return NextResponse.json(posts, { status: 200 });
    }
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

// Create a new post
export async function POST(request: Request) {
  try {
    const { title, content, authorUsername, image_url } = await request.json();

    // Validate input
    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    let authorId = 1; // Default to admin user ID
    
    // If authorUsername is provided, try to find that user
    if (authorUsername) {
      try {
        const author = await findUserByUsername(authorUsername);
        if (author) {
          authorId = author.id;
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

    // Create the post
    const newPost = await createPost({
      title,
      content,
      author_id: authorId,
      image_url
    });

    return NextResponse.json(newPost, { status: 201 });
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json(
      { error: 'Failed to create post: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

// Delete a post
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      );
    }

    const deletedPost = await deletePost(parseInt(id));
    
    if (!deletedPost) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Post deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json(
      { error: 'Failed to delete post' },
      { status: 500 }
    );
  }
}