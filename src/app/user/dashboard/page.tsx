'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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

export default function UserDashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<{[key: number]: Comment[]}>({});
  const [newComment, setNewComment] = useState<{[key: number]: string}>({});
  const [replyingTo, setReplyingTo] = useState<{[key: number]: {id: number, username: string} | null}>({});
  const [likes, setLikes] = useState<{[key: number]: number}>({});
  const [userLikes, setUserLikes] = useState<{[key: number]: boolean}>({});
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const commentRefs = useRef<{[key: number]: HTMLInputElement | null}>({});

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    
    // Fetch posts
    fetchPosts();
    
    // Fetch notifications
    fetchNotifications();
    
    // Set up interval to check for new notifications
    const interval = setInterval(fetchNotifications, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [router]);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      const postsData = await response.json();
      
      if (response.ok) {
        setPosts(postsData);
        
        // Fetch comments and likes for each post
        for (const post of postsData) {
          await fetchComments(post.id);
          await fetchLikeCount(post.id);
          await fetchUserLikeStatus(post.id);
        }
      } else {
        console.error('Failed to fetch posts:', postsData.error);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (postId: number) => {
    try {
      const response = await fetch(`/api/comments?postId=${postId}`);
      const commentsData = await response.json();
      
      if (response.ok) {
        setComments(prev => ({ ...prev, [postId]: commentsData }));
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const fetchLikeCount = async (postId: number) => {
    try {
      const response = await fetch(`/api/likes?postId=${postId}`);
      const likesData = await response.json();
      
      if (response.ok) {
        setLikes(prev => ({ ...prev, [postId]: likesData.count }));
      }
    } catch (error) {
      console.error('Error fetching like count:', error);
    }
  };

  const fetchUserLikeStatus = async (postId: number) => {
    try {
      // In a real app, you would check if the current user has liked the post
      // For now, we'll set a random status for demonstration
      const hasLiked = Math.random() > 0.5;
      setUserLikes(prev => ({ ...prev, [postId]: hasLiked }));
    } catch (error) {
      console.error('Error fetching user like status:', error);
    }
  };

  const fetchNotifications = async () => {
    if (!user?.id) return;
    
    try {
      const response = await fetch(`/api/notifications?userId=${user.id}`);
      const notificationsData = await response.json();
      
      if (response.ok) {
        setNotifications(notificationsData);
        setUnreadCount(notificationsData.length);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleAddComment = async (postId: number) => {
    const content = newComment[postId];
    if (!content?.trim()) return;
    
    // Check if this is a reply
    const parentId = replyingTo[postId]?.id || undefined;
    
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId,
          userId: user.id,
          content,
          parentId
        }),
      });
      
      const commentData = await response.json();
      
      if (response.ok) {
        // Add the new comment to the list
        setComments(prev => ({
          ...prev,
          [postId]: [...(prev[postId] || []), commentData]
        }));
        
        // Clear the comment input
        setNewComment(prev => ({ ...prev, [postId]: '' }));
        setReplyingTo(prev => ({ ...prev, [postId]: null }));
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleReply = (postId: number, commentId: number, username: string) => {
    setReplyingTo(prev => ({ ...prev, [postId]: { id: commentId, username } }));
    setNewComment(prev => ({ ...prev, [postId]: `@${username} ` }));
    
    // Focus the comment input
    setTimeout(() => {
      if (commentRefs.current[postId]) {
        commentRefs.current[postId]?.focus();
      }
    }, 100);
  };

  const handleLike = async (postId: number) => {
    try {
      // Toggle like status
      const currentlyLiked = userLikes[postId];
      
      if (currentlyLiked) {
        // Unlike
        await fetch(`/api/likes?postId=${postId}&userId=${user.id}`, {
          method: 'DELETE',
        });
        
        // Update local state
        setUserLikes(prev => ({ ...prev, [postId]: false }));
        setLikes(prev => ({ ...prev, [postId]: (prev[postId] || 1) - 1 }));
      } else {
        // Like
        await fetch('/api/likes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            postId,
            userId: user.id
          }),
        });
        
        // Update local state
        setUserLikes(prev => ({ ...prev, [postId]: true }));
        setLikes(prev => ({ ...prev, [postId]: (prev[postId] || 0) + 1 }));
      }
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleShare = async (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    // Create share data
    const shareData = {
      title: post.title,
      text: post.content.substring(0, 100) + '...',
      url: `${window.location.origin}/post/${postId}`,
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

  const markNotificationAsRead = async (notificationId: number) => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notificationId }),
      });
      
      // Update local state
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      setUnreadCount(prev => prev - 1);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleViewCommentHistory = () => {
    router.push('/user/comments');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">User Dashboard</h1>
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <button className="text-gray-500 hover:text-gray-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              {notifications.length > 0 && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg py-1 z-50">
                  <div className="px-4 py-2 border-b">
                    <h3 className="text-sm font-medium text-gray-900">Notifications</h3>
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {notifications.map((notification) => (
                      <div 
                        key={notification.id} 
                        className="px-4 py-3 border-b hover:bg-gray-50 cursor-pointer"
                        onClick={() => markNotificationAsRead(notification.id)}
                      >
                        <p className="text-sm text-gray-700">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <span className="text-gray-700">Hello, {user?.username}</span>
            <div className="flex space-x-2">
              <button
                onClick={handleViewCommentHistory}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                My Comments
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Latest Blog Posts</h2>
            
            {posts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No blog posts available yet.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {posts.map((post) => (
                  <div key={post.id} className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                      <Link href={`/post/${post.id}`} className="text-xl font-bold text-gray-900 hover:text-indigo-600">
                        {post.title}
                      </Link>
                      
                      {post.image_url && (
                        <div className="mt-4">
                          <img src={post.image_url} alt={post.title} className="w-full h-64 object-cover rounded-md" />
                        </div>
                      )}
                      
                      <p className="mt-4 text-gray-700 line-clamp-3">{post.content}</p>
                      
                      <div className="mt-4 flex items-center text-sm text-gray-500">
                        <span>By {post.author_name}</span>
                        <span className="mx-2">•</span>
                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                      </div>
                      
                      {/* Action buttons */}
                      <div className="mt-6 flex space-x-4">
                        <button
                          onClick={() => handleLike(post.id)}
                          className={`flex items-center space-x-1 ${userLikes[post.id] ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                          </svg>
                          <span>{likes[post.id] || 0}</span>
                        </button>
                        
                        <button
                          onClick={() => handleShare(post.id)}
                          className="flex items-center space-x-1 text-gray-500 hover:text-blue-500"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                          </svg>
                          <span>Share</span>
                        </button>
                        
                        <Link href={`/post/${post.id}`} className="flex items-center space-x-1 text-gray-500 hover:text-indigo-500">
                          <span>Read more</span>
                        </Link>
                      </div>
                      
                      {/* Comments section */}
                      <div className="mt-6">
                        <h4 className="text-lg font-medium text-gray-900">Comments</h4>
                        
                        {/* Add comment form */}
                        <div className="mt-4 flex space-x-2">
                          <input
                            ref={(el) => { commentRefs.current[post.id] = el; }}
                            type="text"
                            value={newComment[post.id] || ''}
                            onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                            placeholder={replyingTo[post.id] ? `Reply to @${replyingTo[post.id]?.username}...` : "Add a comment..."}
                            className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleAddComment(post.id);
                              }
                            }}
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            Post
                          </button>
                        </div>
                        
                        {/* Show replying to indicator */}
                        {replyingTo[post.id] && (
                          <div className="mt-2 text-sm text-gray-500 flex items-center">
                            <span>Replying to @{replyingTo[post.id]?.username}</span>
                            <button 
                              onClick={() => setReplyingTo(prev => ({ ...prev, [post.id]: null }))}
                              className="ml-2 text-indigo-600 hover:text-indigo-800"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                        
                        {/* Comments list with replies */}
                        <div className="mt-4 space-y-4">
                          {(comments[post.id] || []).slice(0, 2).map((comment) => {
                            // Group comments and replies
                            const topLevelComments = (comments[post.id] || []).filter(c => !c.parent_id);
                            const replies = (comments[post.id] || []).filter(c => c.parent_id);
                            
                            // For the first 2 top-level comments, show them and their replies
                            if (comment.parent_id) return null; // Skip replies in the main loop
                            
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
                                <p className="mt-1 text-gray-700">{comment.content}</p>
                                <button 
                                  onClick={() => handleReply(post.id, comment.id, comment.username)}
                                  className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
                                >
                                  Reply
                                </button>
                                
                                {/* Replies */}
                                {commentReplies.length > 0 && (
                                  <div className="mt-3 pl-4 border-l-2 border-gray-200 space-y-3">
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
                                          onClick={() => handleReply(post.id, reply.id, reply.username)}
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
                          })}
                          {(comments[post.id] || []).length > 2 && (
                            <Link href={`/post/${post.id}`} className="text-indigo-600 hover:text-indigo-800 text-sm">
                              View all {(comments[post.id] || []).length} comments
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}