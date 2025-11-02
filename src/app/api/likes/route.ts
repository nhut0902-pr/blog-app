import { NextResponse } from 'next/server';
import { createLike, removeLike, getPostLikeCount, userLikedPost, createNotification } from '@/lib/post';

// Like a post
export async function POST(request: Request) {
  try {
    const { postId, userId } = await request.json();

    if (!postId || !userId) {
      return NextResponse.json(
        { error: 'Post ID and user ID are required' },
        { status: 400 }
      );
    }

    const like = await createLike({ post_id: postId, user_id: userId });
    
    // Create notification for post author (if it's a new like)
    if (like) {
      try {
        // Get post and user info
        const postResponse = await fetch(`/api/posts?id=${postId}`);
        const postData = await postResponse.json();
        
        const userResponse = await fetch(`/api/users?id=${userId}`);
        const userData = await userResponse.json();
        
        if (postResponse.ok && userResponse.ok && postData.author_id !== userId) {
          const message = `${userData.username} liked your post "${postData.title}"`;
          
          await createNotification({
            user_id: postData.author_id,
            type: 'like',
            post_id: postId,
            message
          });
        }
      } catch (notificationError) {
        console.error('Failed to create notification:', notificationError);
      }
    }
    
    return NextResponse.json(like, { status: 201 });
  } catch (error) {
    console.error('Error liking post:', error);
    return NextResponse.json(
      { error: 'Failed to like post' },
      { status: 500 }
    );
  }
}

// Unlike a post
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    const userId = searchParams.get('userId');
    
    if (!postId || !userId) {
      return NextResponse.json(
        { error: 'Post ID and user ID are required' },
        { status: 400 }
      );
    }

    const like = await removeLike(parseInt(postId), parseInt(userId));
    
    return NextResponse.json(like, { status: 200 });
  } catch (error) {
    console.error('Error unliking post:', error);
    return NextResponse.json(
      { error: 'Failed to unlike post' },
      { status: 500 }
    );
  }
}

// Get like count for a post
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

    const count = await getPostLikeCount(parseInt(postId));
    
    return NextResponse.json({ count }, { status: 200 });
  } catch (error) {
    console.error('Error fetching like count:', error);
    return NextResponse.json(
      { error: 'Failed to fetch like count' },
      { status: 500 }
    );
  }
}