import { NextResponse } from 'next/server';
import { addTagToPost, createTag } from '@/lib/post';

// Add a tag to a post
export async function POST(request: Request) {
  try {
    const { postId, tagName } = await request.json();

    if (!postId || !tagName) {
      return NextResponse.json(
        { error: 'Post ID and tag name are required' },
        { status: 400 }
      );
    }

    // Create the tag if it doesn't exist
    const tag = await createTag({ name: tagName });
    
    // Add the tag to the post
    const result = await addTagToPost(postId, tag.id!);
    
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error adding tag to post:', error);
    return NextResponse.json(
      { error: 'Failed to add tag to post' },
      { status: 500 }
    );
  }
}