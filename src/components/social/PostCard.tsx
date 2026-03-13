'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, Send, X, ChevronLeft, ChevronRight, MoreVertical, Edit2, Trash2, Archive, Check, Lock } from 'lucide-react';
import type { PostWithAuthor, CommentWithAuthor } from '@/hooks/useSocialFeed';
import { useAuth } from '@/components/providers/AuthProvider';
import type { PostStatus } from '@/types';

interface PostCardProps {
  post: PostWithAuthor;
  onLike: (postId: string, isLiked: boolean) => void;
  onComment: (postId: string, content: string) => void;
  onUpdate: (postId: string, data: Partial<PostWithAuthor>) => void;
  onDelete: (postId: string) => void;
  getComments: (postId: string) => Promise<CommentWithAuthor[]>;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return 'الآن';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `منذ ${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `منذ ${days} يوم`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `منذ ${weeks} أسبوع`;
  return new Date(dateStr).toLocaleDateString('ar-SA');
}

const MAX_CONTENT_LENGTH = 300;
const MAX_VISIBLE_IMAGES = 4;

export default function PostCard({ post, onLike, onComment, onUpdate, onDelete, getComments }: PostCardProps) {
  const { user } = useAuth();
  const [showFullContent, setShowFullContent] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentWithAuthor[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isOwner = user?.id === post.author_id;
  const isAdmin = user?.role === 'admin';
  const canManage = isOwner || (isAdmin && post.author?.role === 'employee');

  const isLongContent = post.content.length > MAX_CONTENT_LENGTH;
  const displayContent = isLongContent && !showFullContent
    ? post.content.substring(0, MAX_CONTENT_LENGTH) + '...'
    : post.content;

  const images = post.attachments || [];
  const visibleImages = images.slice(0, MAX_VISIBLE_IMAGES);
  const remainingCount = images.length - MAX_VISIBLE_IMAGES;

  const handleLike = () => {
    setLikeAnimating(true);
    onLike(post.id, !!post.is_liked);
    setTimeout(() => setLikeAnimating(false), 500);
  };

  const handleToggleComments = async () => {
    if (!showComments) {
      setIsCommentsLoading(true);
      const data = await getComments(post.id);
      setComments(data);
      setIsCommentsLoading(false);
    }
    setShowComments(!showComments);
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim()) return;
    await onComment(post.id, commentText.trim());
    setCommentText('');
    // Refresh comments
    const data = await getComments(post.id);
    setComments(data);
  };

  const handleCommentKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitComment();
    }
  };

  const getImageGridClass = () => {
    if (images.length === 1) return 'post-card__images--1';
    if (images.length === 2) return 'post-card__images--2';
    if (images.length === 3) return 'post-card__images--3';
    return 'post-card__images--many';
  };

  // Lightbox keyboard
  useEffect(() => {
    if (lightboxImage === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
      if (e.key === 'ArrowLeft' && lightboxImage < images.length - 1) setLightboxImage(lightboxImage + 1);
      if (e.key === 'ArrowRight' && lightboxImage > 0) setLightboxImage(lightboxImage - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxImage, images.length]);

  const handleUpdate = async (data: Partial<PostWithAuthor>) => {
    setIsUpdating(true);
    await onUpdate(post.id, data);
    setIsUpdating(false);
    setShowMenu(false);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنشور؟')) {
      await onDelete(post.id);
    }
  };

  const handleSaveEdit = async () => {
    if (!editedContent.trim() || editedContent === post.content) {
      setIsEditing(false);
      return;
    }
    await handleUpdate({ content: editedContent.trim() });
  };

  if (!post.author) return null;

  return (
    <div className="post-card">
      {/* Header */}
      <div className="post-card__header">
        <div className="post-card__avatar">
          {post.author.avatar_url ? (
            <img src={post.author.avatar_url} alt={post.author.full_name} />
          ) : (
            <span>{getInitials(post.author.full_name)}</span>
          )}
        </div>
        <div className="post-card__user-info">
          <div className="post-card__user-name">
            {post.author.full_name}
            {post.status === 'draft' && (
              <span className="post-card__draft-badge">
                {post.locked_by_admin && <Lock size={10} style={{ marginLeft: 4 }} />}
                مسودة
              </span>
            )}
          </div>
          <div className="post-card__time">{timeAgo(post.created_at)}</div>
        </div>

        {canManage && (
          <div className="post-card__menu-container" ref={menuRef}>
            <button 
              className="post-card__menu-btn"
              onClick={() => setShowMenu(!showMenu)}
            >
              <MoreVertical size={20} />
            </button>
            {showMenu && (
              <div className="post-card__dropdown">
                <button 
                  className="post-card__dropdown-item"
                  onClick={() => {
                    setIsEditing(true);
                    setShowMenu(false);
                  }}
                >
                  <Edit2 size={16} />
                  تعديل المنشور
                </button>
                <button 
                  className="post-card__dropdown-item"
                  onClick={() => handleUpdate({ status: post.status === 'draft' ? 'published' : 'draft' })}
                  disabled={post.status === 'draft' && post.locked_by_admin && !isAdmin}
                  style={{ opacity: (post.status === 'draft' && post.locked_by_admin && !isAdmin) ? 0.5 : 1 }}
                >
                  <Archive size={16} />
                  {post.status === 'draft' ? 'نشر المنشور' : 'نقل للمسودة'}
                  {post.status === 'draft' && post.locked_by_admin && !isAdmin && (
                     <span style={{ fontSize: '9px', marginRight: 'auto', opacity: 0.8 }}>(مقفل من الإدارة)</span>
                  )}
                </button>
                <div className="post-card__dropdown-divider" />
                <button 
                  className="post-card__dropdown-item post-card__dropdown-item--danger"
                  onClick={handleDelete}
                >
                  <Trash2 size={16} />
                  حذف المنشور
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {isEditing ? (
        <div className="post-card__edit-mode">
          <textarea
            className="post-card__edit-textarea"
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            autoFocus
          />
          <div className="post-card__edit-actions">
            <button 
              className="post-card__edit-btn post-card__edit-btn--save"
              onClick={handleSaveEdit}
              disabled={isUpdating}
            >
              <Check size={16} />
              حفظ
            </button>
            <button 
              className="post-card__edit-btn post-card__edit-btn--cancel"
              onClick={() => {
                setIsEditing(false);
                setEditedContent(post.content);
              }}
              disabled={isUpdating}
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : post.content && (
        <div className="post-card__content">
          {displayContent}
          {isLongContent && (
            <button
              className="post-card__show-more"
              onClick={() => setShowFullContent(!showFullContent)}
            >
              {showFullContent ? 'عرض أقل' : 'عرض المزيد'}
            </button>
          )}
        </div>
      )}

      {/* Image Grid */}
      {images.length > 0 && (
        <div className={`post-card__images ${getImageGridClass()}`}>
          {visibleImages.map((url, i) => (
            <div
              key={i}
              className="post-card__image-item"
              onClick={() => setLightboxImage(i)}
            >
              <img src={url} alt={`صورة ${i + 1}`} loading="lazy" />
              {i === MAX_VISIBLE_IMAGES - 1 && remainingCount > 0 && (
                <div className="post-card__image-more">+{remainingCount}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      {(post.likes_count > 0 || post.comments_count > 0) && (
        <div className="post-card__stats">
          {post.likes_count > 0 && (
            <span>❤️ {post.likes_count}</span>
          )}
          {post.comments_count > 0 && (
            <span
              style={{ cursor: 'pointer' }}
              onClick={handleToggleComments}
            >
              {post.comments_count} تعليق
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="post-card__actions">
        <button
          className={`post-card__action-btn ${post.is_liked ? 'post-card__action-btn--liked' : ''} ${likeAnimating ? 'post-card__action-btn--animate' : ''}`}
          onClick={handleLike}
        >
          <Heart
            size={18}
            className="post-card__like-icon"
            fill={post.is_liked ? 'currentColor' : 'none'}
          />
          إعجاب
        </button>
        <button
          className="post-card__action-btn"
          onClick={() => {
            handleToggleComments();
            setTimeout(() => commentInputRef.current?.focus(), 100);
          }}
        >
          <MessageCircle size={18} />
          تعليق
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="post-card__comments">
          {isCommentsLoading ? (
            <div style={{ textAlign: 'center', padding: '12px', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
              جاري التحميل...
            </div>
          ) : (
            <>
              {comments.length > 0 && (
                <div className="post-card__comments-list">
                  {comments.map((comment) => {
                    if (!comment.author) return null;
                    return (
                      <div key={comment.id} className="post-card__comment">
                        <div className="post-card__comment-avatar">
                        {comment.author.avatar_url ? (
                          <img src={comment.author.avatar_url} alt={comment.author.full_name} />
                        ) : (
                          <span>{getInitials(comment.author.full_name)}</span>
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="post-card__comment-body">
                          <div className="post-card__comment-author">{comment.author.full_name}</div>
                          <div className="post-card__comment-text">{comment.content}</div>
                        </div>
                        <div className="post-card__comment-time">{timeAgo(comment.created_at)}</div>
                      </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Comment input */}
          <div className="post-card__comment-input-row">
            <input
              ref={commentInputRef}
              className="post-card__comment-input"
              placeholder="اكتب تعليقاً..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={handleCommentKeyDown}
            />
            <button
              className="post-card__comment-send"
              onClick={handleSubmitComment}
              disabled={!commentText.trim()}
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxImage !== null && (
        <div className="post-card__lightbox" onClick={() => setLightboxImage(null)}>
          <button
            className="post-card__lightbox-close"
            onClick={() => setLightboxImage(null)}
          >
            <X size={24} />
          </button>
          <img
            src={images[lightboxImage]}
            alt={`صورة ${lightboxImage + 1}`}
            onClick={(e) => e.stopPropagation()}
          />
          {lightboxImage > 0 && (
            <button
              className="post-card__lightbox-nav post-card__lightbox-nav--prev"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxImage(lightboxImage - 1);
              }}
            >
              <ChevronRight size={28} />
            </button>
          )}
          {lightboxImage < images.length - 1 && (
            <button
              className="post-card__lightbox-nav post-card__lightbox-nav--next"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxImage(lightboxImage + 1);
              }}
            >
              <ChevronLeft size={28} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
