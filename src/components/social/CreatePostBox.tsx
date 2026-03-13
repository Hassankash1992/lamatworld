'use client';

import React, { useState, useRef } from 'react';
import { ImageIcon, X, Send, Smile } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

interface CreatePostBoxProps {
  onSubmit: (content: string, attachments?: string[]) => void;
  isLoading?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
}

export default function CreatePostBox({ onSubmit, isLoading }: CreatePostBoxProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    // Auto-resize
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
  };

  const handleImagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: string[] = [];
    Array.from(files).forEach((file) => {
      if (attachments.length + newAttachments.length < 10) {
        newAttachments.push(URL.createObjectURL(file));
      }
    });
    setAttachments((prev) => [...prev, ...newAttachments]);
    e.target.value = ''; // Reset file input
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!content.trim() && attachments.length === 0) return;
    onSubmit(content.trim(), attachments.length > 0 ? attachments : undefined);
    setContent('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isValid = content.trim().length > 0 || attachments.length > 0;

  const getGridClass = () => {
    if (attachments.length === 1) return 'create-post-box__attachments--1';
    if (attachments.length === 2) return 'create-post-box__attachments--2';
    return 'create-post-box__attachments--multi';
  };

  return (
    <div className="create-post-box">
      <div className="create-post-box__top">
        <div className="create-post-box__avatar">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt={user.full_name} />
          ) : (
            <span>{user ? getInitials(user.full_name) : '?'}</span>
          )}
        </div>
        <textarea
          ref={textareaRef}
          className="create-post-box__textarea"
          placeholder="شارك ما يدور في ذهنك..."
          value={content}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          rows={1}
        />
      </div>

      {attachments.length > 0 && (
        <div className={`create-post-box__attachments ${getGridClass()}`}>
          {attachments.map((url, i) => (
            <div key={i} className="create-post-box__attachment-item">
              <img src={url} alt={`مرفق ${i + 1}`} />
              <button
                className="create-post-box__attachment-remove"
                onClick={() => removeAttachment(i)}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="create-post-box__bottom">
        <div className="create-post-box__actions">
          <button
            className="create-post-box__action-btn"
            onClick={() => fileInputRef.current?.click()}
            title="إرفاق صور"
          >
            <ImageIcon size={20} />
          </button>
          <button className="create-post-box__action-btn" title="إيموجي">
            <Smile size={20} />
          </button>
        </div>
        <button
          className="create-post-box__submit"
          onClick={handleSubmit}
          disabled={!isValid || isLoading}
        >
          {isLoading ? (
            <span className="animate-spin" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' }} />
          ) : (
            <>
              <Send size={16} />
              نشر
            </>
          )}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleImagesSelect}
        style={{ display: 'none' }}
      />
    </div>
  );
}
