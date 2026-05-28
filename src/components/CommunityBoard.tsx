/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Cpu, 
  Send, 
  Plus, 
  UserCheck, 
  Clock, 
  ChevronUp, 
  Filter,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { CommunityPost } from '../types';

interface CommunityBoardProps {
  posts: CommunityPost[];
  onAddPost: (topic: string, author: string, content: string) => Promise<any>;
  onUpvotePost: (id: string) => Promise<any>;
}

export default function CommunityBoard({
  posts,
  onAddPost,
  onUpvotePost
}: CommunityBoardProps) {
  const [topic, setTopic] = useState('');
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !content.trim()) return;

    setSubmitting(true);
    try {
      await onAddPost(topic, author || 'Anonymous Scholar', content);
      setTopic('');
      setAuthor('');
      setContent('');
      setSuccessInfo(true);
      setTimeout(() => setSuccessInfo(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16 space-y-8 text-slate-800">
      {/* Search and Auto-Gen Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-sans font-bold">
            <Cpu className="w-3.5 h-3.5" />
            <span>GLOBAL SCHOLARS LEARNING FORUM</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">
            Satori Collaboration Forum
          </h1>
          <p className="text-sm text-slate-606 text-slate-605 text-slate-600 leading-relaxed font-sans font-medium">
            Share analogies, correct misconceptions, and challenge other learners on Satori's persistent community network.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Forum feed list */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex justify-between items-center bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
            <span className="text-xs text-slate-600 font-sans font-bold flex items-center gap-1">
              <Filter className="w-3 h-3 text-slate-500" />
              <span>Sort: Recent scholarly uploads</span>
            </span>

            <span className="text-[10px] text-slate-500 font-sans font-bold">{posts.length} Active Posts</span>
          </div>

          <div className="space-y-4">
            {posts.map((post) => (
              <div 
                key={post.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all space-y-3.5 relative shadow-sm text-slate-800"
              >
                {/* Header author info */}
                <div className="flex justify-between items-center text-xs text-slate-400 font-sans font-bold">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span className="text-slate-800 font-bold font-sans">{post.author}</span>
                  </div>

                  <span className="text-[10px]">
                    {new Date(post.timestamp).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-sans font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-105">
                    #{post.topic}
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed font-sans font-medium pt-1">
                    {post.content}
                  </p>
                </div>

                {/* Engagement icons */}
                <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                  <button 
                    onClick={() => onUpvotePost(post.id)}
                    className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-blue-600 transition-colors bg-slate-50 hover:bg-slate-100 px-3 py-1.5 border border-slate-200 rounded-lg cursor-pointer font-bold"
                  >
                    <ChevronUp className="w-3.5 h-3.5 text-blue-650 text-blue-600" />
                    <span className="font-sans font-bold">{post.upvotes} Upvotes</span>
                  </button>

                  <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{post.commentsCount} comments</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Input Form Column */}
        <div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-sm text-slate-800">
            <h3 className="text-sm font-bold text-slate-900 font-sans flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-650 text-blue-600" />
              <span>Share an Analogy</span>
            </h3>

            <p className="text-[11px] text-slate-505 text-slate-500 leading-relaxed font-medium">
              Found a child-friendly explanation or debugged a loophole? Post it instantly for adjacent peers.
            </p>

            {successInfo && (
              <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg text-xs flex items-center gap-1 border border-emerald-200 shadow-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Scholar post saved!</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5" id="community-post-form">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-sans font-bold block">TOPIC SLUG</label>
                <input 
                  type="text" 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Feynman Technique" 
                  required
                  className="w-full bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-200 text-slate-800 placeholder:text-slate-400 text-xs font-sans font-medium outline-none focus:border-blue-500/50"
                  id="post-topic-input"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-sans font-bold block">YOUR PROFILE NAME</label>
                <input 
                  type="text" 
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. RichardFeynmanFan" 
                  className="w-full bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-200 text-slate-800 placeholder:text-slate-400 text-xs font-sans font-medium outline-none focus:border-blue-500/50"
                  id="post-author-input"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-sans font-bold block">ANALOGOUS CONTENT</label>
                <textarea 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write analogy, comparison, or insight simply here..." 
                  required
                  rows={4}
                  className="w-full bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-200 text-slate-800 placeholder:text-slate-400 text-xs font-sans font-medium outline-none focus:border-blue-500/50 resize-none"
                  id="post-content-input"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !topic.trim() || !content.trim()}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 border-none shadow-sm"
                id="post-submit-btn"
              >
                <Send className="w-3 h-3 fill-current" />
                <span>{submitting ? '...' : 'Publish Scholar post'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
