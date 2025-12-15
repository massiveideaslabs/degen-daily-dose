'use client';

import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Save, Trash2, Plus, RefreshCw, X, ChevronLeft } from 'lucide-react';
import { NewsItem, SourceLink } from '../types';
import { getSystemPrompt, resetSystemPrompt } from '../services/geminiService';

interface AdminPanelProps {
  onExit: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onExit }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'content' | 'settings'>('content');
  
  // Content State
  const [posts, setPosts] = useState<NewsItem[]>([]);
  const [editingPost, setEditingPost] = useState<Partial<NewsItem> | null>(null);
  
  // Settings State
  const [promptText, setPromptText] = useState('');

  useEffect(() => {
    // Check if previously logged in session exists (optional, keeping it simple for now)
    // For now, simple password check every time
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadPosts();
      // Note: Prompt editing via UI is disabled for now - can be added via API later
      setPromptText(getSystemPrompt());
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'pumpitup') {
      setIsAuthenticated(true);
    } else {
      alert('ACCESS DENIED. NGMI.');
    }
  };

  const loadPosts = async () => {
    try {
      const response = await fetch('/api/articles?limit=100');
      if (response.ok) {
        const data = await response.json();
        setPosts(data.articles || []);
      }
    } catch (error) {
      console.error('Failed to load posts:', error);
    }
  };

  const handleSavePost = async () => {
    if (!editingPost || !editingPost.title || !editingPost.date) return;
    
    const adminPassword = 'pumpitup'; // In production, use proper auth
    
    try {
      const action = editingPost.id ? 'update' : 'create';
      const slug = editingPost.id ? editingPost.id.replace('briefing-', '') : undefined;
      const articleData: any = {
        title: editingPost.title,
        date: editingPost.date,
        summary: editingPost.summary || '',
        companies: editingPost.companies || [],
        sourceLinks: editingPost.sourceLinks || [],
      };
      
      if (action === 'update' && slug) {
        articleData.slug = slug;
      }

      const response = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminPassword}`,
        },
        body: JSON.stringify({
          action,
          article: articleData,
        }),
      });

      if (response.ok) {
        setEditingPost(null);
        await loadPosts();
        alert('Post saved successfully');
      } else {
        const errorData = await response.json();
        alert(`Failed to save post: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error saving post:', error);
      alert('Error saving post');
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm('Are you sure you want to burn this post?')) return;
    
    const adminPassword = 'pumpitup'; // In production, use proper auth
    const slug = id.replace('briefing-', '');
    
    try {
      const response = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminPassword}`,
        },
        body: JSON.stringify({
          action: 'delete',
          article: { slug },
        }),
      });

      if (response.ok) {
        await loadPosts();
        alert('Post deleted');
      } else {
        const errorData = await response.json();
        alert(`Failed to delete post: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Error deleting post');
    }
  };

  const handleSavePrompt = () => {
    // Note: Prompt saving via API can be implemented later
    // For now, this would require a new API endpoint
    alert('Prompt editing via API not yet implemented. Use environment variable SYSTEM_PROMPT.');
  };

  const handleResetPrompt = () => {
    if(confirm('Reset prompt to default?')) {
        setPromptText(resetSystemPrompt());
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Lock className="w-16 h-16 text-zinc-700" />
        <h2 className="text-2xl font-bold font-mono uppercase text-white tracking-widest">Restricted Access</h2>
        <form onSubmit={handleLogin} className="flex flex-col gap-4 w-full max-w-xs">
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Passcode"
            className="bg-zinc-900 border border-zinc-700 text-white px-4 py-3 font-mono text-center outline-none focus:border-fuchsia-500 transition-colors"
          />
          <button type="submit" className="bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-mono font-bold py-3 uppercase tracking-wider flex items-center justify-center gap-2">
            <Unlock className="w-4 h-4" /> Unlock
          </button>
        </form>
        <button onClick={onExit} className="text-zinc-500 hover:text-white font-mono text-xs uppercase underline">Return to Feed</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-4">
            <button onClick={onExit} className="p-2 hover:bg-zinc-900 rounded-full transition-colors">
                <ChevronLeft className="w-5 h-5 text-zinc-500" />
            </button>
            <h1 className="text-2xl font-bold font-mono text-white">ADMIN_CONSOLE</h1>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => setActiveTab('content')}
                className={`px-4 py-2 font-mono text-sm font-bold uppercase ${activeTab === 'content' ? 'bg-fuchsia-600 text-white' : 'bg-zinc-900 text-zinc-400 hover:text-white'}`}
            >
                Content
            </button>
            <button 
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 font-mono text-sm font-bold uppercase ${activeTab === 'settings' ? 'bg-fuchsia-600 text-white' : 'bg-zinc-900 text-zinc-400 hover:text-white'}`}
            >
                Settings
            </button>
        </div>
      </div>

      {activeTab === 'content' && (
        <div className="space-y-6">
            {!editingPost ? (
                <>
                    <button 
                        onClick={() => setEditingPost({ 
                            id: '', 
                            title: '', 
                            date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), 
                            summary: '', 
                            companies: [],
                            sourceLinks: []
                        })}
                        className="w-full py-4 border-2 border-dashed border-zinc-800 hover:border-fuchsia-500 text-zinc-500 hover:text-fuchsia-500 font-mono uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
                    >
                        <Plus className="w-4 h-4" /> New Manual Entry
                    </button>
                    
                    <div className="grid gap-4">
                        {posts.map(post => (
                            <div key={post.id} className="p-4 bg-zinc-900/50 border border-zinc-800 flex items-center justify-between group">
                                <div>
                                    <div className="text-xs text-fuchsia-500 font-mono mb-1">{post.date}</div>
                                    <div className="font-bold text-white">{post.title}</div>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => setEditingPost(post)} className="p-2 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded">Edit</button>
                                    <button onClick={() => handleDeletePost(post.id)} className="p-2 hover:bg-red-900/30 text-zinc-400 hover:text-red-500 rounded"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="bg-zinc-900 border border-zinc-800 p-6 space-y-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-mono text-white font-bold uppercase">Editor Mode</h3>
                        <button onClick={() => setEditingPost(null)} className="p-2 hover:bg-zinc-800"><X className="w-5 h-5" /></button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-mono text-zinc-500 mb-1">Title</label>
                                <input 
                                    className="w-full bg-black border border-zinc-700 p-2 text-white font-bold focus:border-fuchsia-500 outline-none"
                                    value={editingPost.title}
                                    onChange={e => setEditingPost({...editingPost, title: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-mono text-zinc-500 mb-1">Date String (e.g. October 26, 2024)</label>
                                <input 
                                    className="w-full bg-black border border-zinc-700 p-2 text-white font-mono focus:border-fuchsia-500 outline-none"
                                    value={editingPost.date}
                                    onChange={e => setEditingPost({...editingPost, date: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-mono text-zinc-500 mb-1">Companies (comma separated)</label>
                                <input 
                                    className="w-full bg-black border border-zinc-700 p-2 text-white font-mono focus:border-fuchsia-500 outline-none"
                                    value={editingPost.companies?.join(', ')}
                                    onChange={e => setEditingPost({...editingPost, companies: e.target.value.split(',').map(s => s.trim())})}
                                />
                            </div>
                             <div>
                                <label className="block text-xs font-mono text-zinc-500 mb-1">ID (Read Only)</label>
                                <input 
                                    className="w-full bg-zinc-800 border border-zinc-800 p-2 text-zinc-500 font-mono outline-none"
                                    value={editingPost.id || 'Will be generated'}
                                    readOnly
                                />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <label className="block text-xs font-mono text-zinc-500 mb-1">Summary (Markdown)</label>
                            <textarea 
                                className="w-full h-64 bg-black border border-zinc-700 p-4 text-zinc-300 font-mono text-sm focus:border-fuchsia-500 outline-none resize-none"
                                value={editingPost.summary}
                                onChange={e => setEditingPost({...editingPost, summary: e.target.value})}
                            />
                        </div>
                    </div>
                    
                    <div className="pt-4 border-t border-zinc-800 flex justify-end gap-4">
                        <button onClick={() => setEditingPost(null)} className="px-6 py-2 text-zinc-500 font-mono hover:text-white transition-colors">Cancel</button>
                        <button onClick={handleSavePost} className="px-6 py-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-mono font-bold uppercase flex items-center gap-2">
                            <Save className="w-4 h-4" /> Save Post
                        </button>
                    </div>
                </div>
            )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-white font-bold uppercase">System Prompt Engineering</h3>
                    <button onClick={handleResetPrompt} className="text-xs text-zinc-500 hover:text-red-500 font-mono uppercase flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" /> Reset Default
                    </button>
                </div>
                <p className="text-xs text-zinc-500 mb-4 font-mono">
                    Use <span className="text-fuchsia-500">{`{{DATE}}`}</span> as the placeholder for dynamic date injection.
                </p>
                <textarea 
                    className="w-full h-[60vh] bg-black border border-zinc-700 p-4 text-fuchsia-100 font-mono text-sm leading-relaxed focus:border-fuchsia-500 outline-none"
                    value={promptText}
                    onChange={e => setPromptText(e.target.value)}
                />
                <div className="mt-4 flex justify-end">
                    <button onClick={handleSavePrompt} className="px-6 py-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-mono font-bold uppercase flex items-center gap-2">
                        <Save className="w-4 h-4" /> Update Prompt
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;