import { NextResponse } from 'next/server';
import { createComment, getPostComments } from '@/lib/post';

// Create a new comment
export async function POST(request: Request) {
  try {
    const { postId, userId, content, parentId } = await request.json();

    if (!postId || !userId || !content) {
      return NextResponse.json(
        { error: 'Post ID, user ID, and content are required' },
        { status: 400 }
      );
    }

    const newComment = await createComment({ post_id: postId, user_id: userId, parent_id: parentId, content });
    
    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

// Get comments for a post
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    
    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      );
    }

    const comments = await getPostComments(parseInt(postId));
    
    return NextResponse.json(comments, { status: 200 });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments: ' + (error as Error).message },
      { status: 500 }
    );
  }
}