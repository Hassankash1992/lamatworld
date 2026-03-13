'use client';

import React from 'react';
import { Newspaper } from 'lucide-react';
import PostCard from './PostCard';
import type { PostWithAuthor, CommentWithAuthor } from '@/hooks/useSocialFeed';

interface FeedProps {
  posts: PostWithAuthor[];
  isLoading: boolean;
  onLike: (postId: string, isLiked: boolean) => void;
  onComment: (postId: string, content: string) => void;
  getComments: (postId: string) => Promise<CommentWithAuthor[]>;
}

function FeedSkeleton() {
  return (
    <div className="feed-skeleton">
      {[1, 2, 3].map((i) => (
        <div key={i} className="feed-skeleton__card">
          <div className="feed-skeleton__header">
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%' }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ width: 120, height: 14, marginBottom: 6 }} />
              <div className="skeleton" style={{ width: 80, height: 10 }} />
            </div>
          </div>
          <div className="skeleton" style={{ width: '100%', height: 16, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: '75%', height: 16, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: '100%', height: 200, borderRadius: 'var(--radius-md)' }} />
        </div>
      ))}
    </div>
  );
}

export default function Feed({ posts, isLoading, onLike, onComment, onUpdate, onDelete, getComments }: FeedProps & { onUpdate: (postId: string, data: Partial<PostWithAuthor>) => void; onDelete: (postId: string) => void }) {
  if (isLoading) {
    return <FeedSkeleton />;
  }

  if (posts.length === 0) {
    return (
      <div className="feed__empty">
        <div className="feed__empty-icon">
          <Newspaper size={28} />
        </div>
        <p className="feed__empty-title">لا توجد منشورات بعد</p>
        <p className="feed__empty-desc">كن أول من يشارك شيئاً مع الفريق! 🚀</p>
      </div>
    );
  }

  return (
    <div className="feed">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onComment={onComment}
          onUpdate={onUpdate}
          onDelete={onDelete}
          getComments={getComments}
        />
      ))}
    </div>
  );
}
