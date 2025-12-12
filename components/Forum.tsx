import React, { useState } from 'react';
import { ForumPost, User } from '../types';
import { Button } from './Button';
import { MessageSquare, MapPin, Tag, CornerDownRight } from 'lucide-react';

interface ForumProps {
  user: User;
  posts: ForumPost[];
  onAddPost: (title: string, content: string, category: ForumPost['category']) => void;
  onReply: (postId: string, content: string) => void;
}

export const Forum: React.FC<ForumProps> = ({ user, posts, onAddPost, onReply }) => {
  const [filter, setFilter] = useState<'all' | 'local'>('local');
  const [isCreating, setIsCreating] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState<ForumPost['category']>('general');
  const [replyContent, setReplyContent] = useState<{ [key: string]: string }>({});
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  const filteredPosts = posts.filter(p => {
    if (filter === 'local') return p.location === user.location;
    return true;
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    onAddPost(newPostTitle, newPostContent, newPostCategory);
    setIsCreating(false);
    setNewPostTitle('');
    setNewPostContent('');
    setNewPostCategory('general');
  };

  const handleSubmitReply = (postId: string) => {
    const content = replyContent[postId];
    if (!content?.trim()) return;
    onReply(postId, content);
    setReplyContent(prev => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-stone-200">
        <div>
          <h2 className="text-2xl font-serif font-bold text-stone-900">Community Forum</h2>
          <p className="text-stone-600 text-sm">Connect with other stewards and share knowledge.</p>
        </div>
        <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-lg">
          <button
            onClick={() => setFilter('local')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filter === 'local' ? 'bg-white shadow text-emerald-700' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Local ({user.location})
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filter === 'all' ? 'bg-white shadow text-emerald-700' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Global
          </button>
        </div>
      </div>

      {!isCreating ? (
        <Button onClick={() => setIsCreating(true)} className="w-full sm:w-auto">
          <MessageSquare className="w-4 h-4 mr-2" />
          Start Discussion
        </Button>
      ) : (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 animate-in fade-in slide-in-from-top-2">
          <h3 className="font-bold text-stone-900 mb-4">Create New Post</h3>
          <form onSubmit={handleSubmitPost} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Title</label>
              <input 
                value={newPostTitle}
                onChange={e => setNewPostTitle(e.target.value)}
                className="w-full p-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="What's on your mind?"
              />
            </div>
            <div className="flex gap-4">
               <div className="flex-1">
                 <label className="block text-sm font-medium text-stone-700 mb-1">Category</label>
                 <select 
                    value={newPostCategory}
                    onChange={e => setNewPostCategory(e.target.value as any)}
                    className="w-full p-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                 >
                   <option value="general">General Discussion</option>
                   <option value="care">Tree Care Tips</option>
                   <option value="climate">Climate Change</option>
                 </select>
               </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Content</label>
              <textarea 
                value={newPostContent}
                onChange={e => setNewPostContent(e.target.value)}
                rows={4}
                className="w-full p-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Share your thoughts..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit">Post Message</Button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-stone-200">
            <MessageSquare className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <p className="text-stone-500">No posts in this area yet. Be the first to start a conversation!</p>
          </div>
        ) : (
          filteredPosts.map(post => (
            <div key={post.id} className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden hover:border-emerald-200 transition-colors">
              <div 
                className="p-6 cursor-pointer"
                onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide
                      ${post.category === 'care' ? 'bg-green-100 text-green-800' : 
                        post.category === 'climate' ? 'bg-red-100 text-red-800' : 
                        'bg-stone-100 text-stone-800'}`}
                    >
                      {post.category}
                    </span>
                    <span className="text-stone-400 text-xs flex items-center">
                       <MapPin className="w-3 h-3 mr-1" /> {post.location}
                    </span>
                  </div>
                  <span className="text-stone-400 text-xs">{new Date(post.timestamp).toLocaleDateString()}</span>
                </div>
                
                <h3 className="text-lg font-bold text-stone-900 mb-2">{post.title}</h3>
                <p className="text-stone-600 line-clamp-2">{post.content}</p>
                
                <div className="flex items-center gap-4 mt-4 text-sm text-stone-500">
                   <span className="font-medium text-emerald-700">{post.authorName}</span>
                   <span>•</span>
                   <span>{post.replies.length} replies</span>
                </div>
              </div>

              {expandedPost === post.id && (
                <div className="bg-stone-50 border-t border-stone-100 p-6 animate-in slide-in-from-top-1">
                  <p className="text-stone-800 whitespace-pre-wrap mb-6">{post.content}</p>
                  
                  <div className="space-y-4 pl-4 border-l-2 border-emerald-100 mb-6">
                    {post.replies.map(reply => (
                      <div key={reply.id}>
                         <div className="flex justify-between text-xs text-stone-500 mb-1">
                           <span className="font-bold text-emerald-700">{reply.authorName}</span>
                           <span>{new Date(reply.timestamp).toLocaleDateString()}</span>
                         </div>
                         <p className="text-stone-700 text-sm">{reply.content}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={replyContent[post.id] || ''}
                      onChange={e => setReplyContent(prev => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="Write a reply..."
                      className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <Button size="sm" onClick={() => handleSubmitReply(post.id)}>
                      <CornerDownRight className="w-4 h-4 mr-1" /> Reply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};