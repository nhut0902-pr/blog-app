'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface Post {
  id: number;
  title: string;
  content: string;
  author_name: string;
  image_url?: string;
  created_at: string;
}

interface Comment {
  id: number;
  post_id: number;
  user_id: number;
  parent_id?: number;
  username: string;
  parent_username?: string;
  content: string;
  created_at: string;
}

export default function PostDetail({ params }: { params: { id: string } }) {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<{id: number, username: string} | null>(null);
  const [likes, setLikes] = useState(0);
  const [userLikes, setUserLikes] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const commentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    
    // Fetch post and related data
    fetchPost();
  }, [params.id, router]);

  const fetchPost = async () => {
    try {
      // Fetch post
      const postResponse = await fetch(`/api/posts?id=${params.id}`);
      const postData = await postResponse.json();
      
      if (postResponse.ok) {
        setPost(postData);
      } else {
        router.push('/user/dashboard');
        return;
      }
      
      // Fetch comments
      await fetchComments();
      
      // Fetch likes
      await fetchLikeCount();
      
      // Fetch user like status
      await fetchUserLikeStatus();
    } catch (error) {
      console.error('Error fetching post:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/comments?postId=${params.id}`);
      const commentsData = await response.json();
      
      if (response.ok) {
        setComments(commentsData);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const fetchLikeCount = async () => {
    try {
      const response = await fetch(`/api/likes?postId=${params.id}`);
      const likesData = await response.json();
      
      if (response.ok) {
        setLikes(likesData.count);
      }
    } catch (error) {
      console.error('Error fetching like count:', error);
    }
  };

  const fetchUserLikeStatus = async () => {
    try {
      // In a real app, you would check if the current user has liked the post
      // For now, we'll set a random status for demonstration
      const hasLiked = Math.random() > 0.5;
      setUserLikes(hasLiked);
    } catch (error) {
      console.error('Error fetching user like status:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    
    // Check if this is a reply
    const parentId = replyingTo?.id || undefined;
    
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId: parseInt(params.id),
          userId: user.id,
          content: newComment,
          parentId
        }),
      });
      
      const commentData = await response.json();
      
      if (response.ok) {
        // Add the new comment to the list
        setComments([commentData, ...comments]);
        
        // Clear the comment input
        setNewComment('');
        setReplyingTo(null);
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleReply = (commentId: number, username: string) => {
    setReplyingTo({ id: commentId, username });
    setNewComment(`@${username} `);
    
    // Focus the comment input
    setTimeout(() => {
      commentRef.current?.focus();
    }, 100);
  };

  const handleLike = async () => {
    try {
      // Toggle like status
      if (userLikes) {
        // Unlike
        await fetch(`/api/likes?postId=${params.id}&userId=${user.id}`, {
          method: 'DELETE',
        });
        
        // Update local state
        setUserLikes(false);
        setLikes(likes - 1);
      } else {
        // Like
        await fetch('/api/likes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            postId: parseInt(params.id),
            userId: user.id
          }),
        });
        
        // Update local state
        setUserLikes(true);
        setLikes(likes + 1);
      }
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleShare = async () => {
    if (!post) return;
    
    // Create share data
    const shareData = {
      title: post.title,
      text: post.content.substring(0, 100) + '...',
      url: `${window.location.origin}/post/${params.id}`,
    };
    
    try {
      if (navigator.share) {
        // Use Web Share API if available
        await navigator.share(shareData);
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copied to clipboard!');
      } catch (copyError) {
        console.error('Error copying to clipboard:', copyError);
        alert('Could not share or copy link');
      }
    }
  };

  const handleBack = () => {
    router.push('/user/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Post not found</p>
          <button
            onClick={handleBack}
            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Group comments by parent_id for replies
  const topLevelComments = comments.filter(comment => !comment.parent_id);
  const replies = comments.filter(comment => comment.parent_id);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Blog Post</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-700">Hello, {user?.username}</span>
            <button
              onClick={handleBack}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main>
        <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h2 className="text-2xl font-bold text-gray-900">{post.title}</h2>
              
              {post.image_url && (
                <div className="mt-4">
                  <img src={post.image_url} alt={post.title} className="w-full h-96 object-cover rounded-md" />
                </div>
              )}
              
              <div className="mt-4 flex items-center text-sm text-gray-500">
                <span>By {post.author_name}</span>
                <span className="mx-2">•</span>
                <span>{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
              
              <div className="mt-6 text-gray-700">
                <p className="whitespace-pre-line">{post.content}</p>
              </div>
              
              {/* Action buttons */}
              <div className="mt-8 flex space-x-6">
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-2 ${userLikes ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  <span>{likes}</span>
                </button>
                
                <button
                  onClick={handleShare}
                  className="flex items-center space-x-2 text-gray-500 hover:text-blue-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                  </svg>
                  <span>Share</span>
                </button>
              </div>
              
              {/* Comments section */}
              <div className="mt-10">
                <h3 className="text-xl font-medium text-gray-900">Comments ({comments.length})</h3>
                
                {/* Add comment form */}
                <div className="mt-4">
                  <textarea
                    ref={commentRef}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder={replyingTo ? `Reply to @${replyingTo.username}...` : "Add a comment..."}
                    rows={3}
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                        handleAddComment();
                      }
                    }}
                  />
                  <div className="mt-2 flex space-x-2">
                    <button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      Post Comment
                    </button>
                    {replyingTo && (
                      <button
                        onClick={() => setReplyingTo(null)}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Press Ctrl+Enter to submit</p>
                </div>
                
                {/* Show replying to indicator */}
                {replyingTo && (
                  <div className="mt-2 text-sm text-gray-500">
                    Replying to @{replyingTo.username}
                  </div>
                )}
                
                {/* Comments list */}
                <div className="mt-6 space-y-6">
                  {topLevelComments.length === 0 ? (
                    <p className="text-gray-500">No comments yet. Be the first to comment!</p>
                  ) : (
                    topLevelComments.map((comment) => {
                      // Find replies to this comment
                      const commentReplies = replies.filter(reply => reply.parent_id === comment.id);
                      
                      return (
                        <div key={comment.id} className="bg-gray-50 p-4 rounded-md">
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-900">@{comment.username}</span>
                            <span className="text-sm text-gray-500">
                              {new Date(comment.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="mt-2 text-gray-700">{comment.content}</p>
                          <button 
                            onClick={() => handleReply(comment.id, comment.username)}
                            className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
                          >
                            Reply
                          </button>
                          
                          {/* Replies */}
                          {commentReplies.length > 0 && (
                            <div className="mt-4 pl-4 border-l-2 border-gray-200 space-y-4">
                              {commentReplies.map((reply) => (
                                <div key={reply.id} className="bg-white p-3 rounded-md">
                                  <div className="flex justify-between">
                                    <span className="font-medium text-gray-900">@{reply.username}</span>
                                    <span className="text-sm text-gray-500">
                                      {new Date(reply.created_at).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-gray-700">{reply.content}</p>
                                  <button 
                                    onClick={() => handleReply(reply.id, reply.username)}
                                    className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
                                  >
                                    Reply
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}