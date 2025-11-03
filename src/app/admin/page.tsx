'use client';

import PasswordProtect from '@/components/PasswordProtect';
import { authenticateAdmin } from '@/lib/auth';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

interface Post {
  id: number;
  title: string;
  content: string;
  author_name: string;
  image_url?: string;
  created_at: string;
}

interface Tag {
  id: number;
  name: string;
}

export default function AdminPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [tags, setTags] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load posts on component mount
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      const data = await response.json();
      
      if (response.ok) {
        setPosts(data);
      } else {
        setError(data.error || 'Failed to fetch posts');
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      setError('Failed to fetch posts');
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPost = async () => {
    if (!title.trim() || !content.trim()) {
      alert('Please fill in both title and content');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      let imageUrl = null;
      
      // Upload image if selected
      if (image) {
        const formData = new FormData();
        formData.append('file', image);
        
        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        
        const uploadData = await uploadResponse.json();
        
        if (uploadResponse.ok) {
          imageUrl = uploadData.url;
        } else {
          // If upload fails, show a detailed error message
          console.error('Image upload failed:', uploadData);
          const errorMessage = uploadData.message || uploadData.error || 'Unknown error';
          const shouldContinue = confirm(
            `Image upload failed: ${errorMessage}\n\n` +
            `Do you want to continue creating the post without an image?\n\n` +
            `Click "OK" to continue without image, or "Cancel" to abort.`
          );
          
          if (!shouldContinue) {
            setLoading(false);
            return;
          }
          // If user chooses to continue, we'll create the post without an image
        }
      }

      // Create the post
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          content,
          authorUsername: 'admin',
          image_url: imageUrl
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Add tags if provided
        if (tags.trim()) {
          const tagList = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
          for (const tagName of tagList) {
            await fetch('/api/post-tags', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                postId: data.id,
                tagName
              }),
            });
          }
        }
      
        // Add the new post to the list
        setPosts([data, ...posts]);
        setTitle('');
        setContent('');
        setTags('');
        setImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        
        // Show success message
        alert('Post created successfully!');
      } else {
        setError(data.error || 'Failed to add post');
      }
    } catch (error) {
      console.error('Error adding post:', error);
      setError('Failed to add post: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (id: number) => {
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      const response = await fetch(`/api/posts?id=${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Remove the post from the list
        setPosts(posts.filter(post => post.id !== id));
      } else {
        setError(data.error || 'Failed to delete post');
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      setError('Failed to delete post');
    }
  };

  return (
    <PasswordProtect onAuthenticate={authenticateAdmin} title="Admin Panel">
      <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">Manage your blog posts</p>
              </div>
              <Link 
                href="/admin/stats"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                View Statistics
              </Link>
            </div>
            
            {/* Error message */}
            {error && (
              <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                <div className="rounded-md bg-red-50 p-4">
                  <div className="text-sm text-red-700">{error}</div>
                </div>
              </div>
            )}
            
            {/* Add new post form */}
            <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Create New Post</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Post title"
                  />
                </div>
                
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700">
                    Content
                  </label>
                  <textarea
                    id="content"
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Post content"
                  />
                </div>
                
                <div>
                  <label htmlFor="image" className="block text-sm font-medium text-gray-700">
                    Image (Optional)
                  </label>
                  <div className="mt-1 flex items-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="image"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-md file:border-0
                        file:text-sm file:font-semibold
                        file:bg-indigo-50 file:text-indigo-700
                        hover:file:bg-indigo-100"
                    />
                  </div>
                  {imagePreview && (
                    <div className="mt-2">
                      <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded-md" />
                    </div>
                  )}
                </div>
                
                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
                    Tags (Optional, comma separated)
                  </label>
                  <input
                    type="text"
                    id="tags"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="e.g., technology, programming, web"
                  />
                </div>
                
                <button
                  onClick={handleAddPost}
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Post'}
                </button>
              </div>
            </div>
            
            {/* Posts list */}
            <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Existing Posts</h2>
              <div className="flow-root">
                <ul className="divide-y divide-gray-200">
                  {posts.map((post) => (
                    <li key={post.id} className="py-4">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">{post.title}</h3>
                          {post.image_url && (
                            <div className="mt-2">
                              <img src={post.image_url} alt={post.title} className="h-20 w-20 object-cover rounded-md" />
                            </div>
                          )}
                          <p className="mt-1 text-sm text-gray-500">
                            By {post.author_name} on {new Date(post.created_at).toLocaleDateString()}
                          </p>
                          <p className="mt-1 text-sm text-gray-500 line-clamp-2">{post.content}</p>
                        </div>
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className="ml-4 inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PasswordProtect>
  );
}