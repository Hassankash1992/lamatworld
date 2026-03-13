'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X } from 'lucide-react';
import type { StatusWithAuthor, UserStatusGroup } from '@/hooks/useSocialFeed';

interface StoryViewerProps {
  groups: UserStatusGroup[];
  initialGroupIndex: number;
  onClose: () => void;
  onViewed: (statusId: string) => void;
}

const STORY_DURATION = 5000; // 5 seconds per story

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'الآن';
  if (mins < 60) return `منذ ${mins} د`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} س`;
  return `منذ ${Math.floor(hours / 24)} ي`;
}

const TEXT_BG_COLORS = [
  'linear-gradient(135deg, #7C3AED, #a855f7)',
  'linear-gradient(135deg, #2563eb, #7c3aed)',
  'linear-gradient(135deg, #059669, #10b981)',
  'linear-gradient(135deg, #dc2626, #f97316)',
  'linear-gradient(135deg, #0891b2, #6366f1)',
  'linear-gradient(135deg, #7c3aed, #ec4899)',
  'linear-gradient(135deg, #1e293b, #334155)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
];

export default function StoryViewer({ groups, initialGroupIndex, onClose, onViewed }: StoryViewerProps) {
  const [groupIndex, setGroupIndex] = useState(initialGroupIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(Date.now());

  const currentGroup = groups[groupIndex];
  const currentStory = currentGroup?.statuses[storyIndex];

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const goNext = useCallback(() => {
    const group = groups[groupIndex];
    if (!group) return;

    if (storyIndex < group.statuses.length - 1) {
      // Next story in same group
      setStoryIndex(storyIndex + 1);
      setProgress(0);
      startTimeRef.current = Date.now();
    } else if (groupIndex < groups.length - 1) {
      // Next group
      setGroupIndex(groupIndex + 1);
      setStoryIndex(0);
      setProgress(0);
      startTimeRef.current = Date.now();
    } else {
      // End
      onClose();
    }
  }, [groupIndex, storyIndex, groups, onClose]);

  const goPrev = useCallback(() => {
    if (storyIndex > 0) {
      setStoryIndex(storyIndex - 1);
      setProgress(0);
      startTimeRef.current = Date.now();
    } else if (groupIndex > 0) {
      setGroupIndex(groupIndex - 1);
      const prevGroup = groups[groupIndex - 1];
      setStoryIndex(prevGroup.statuses.length - 1);
      setProgress(0);
      startTimeRef.current = Date.now();
    }
  }, [groupIndex, storyIndex, groups]);

  // Auto-advance timer
  useEffect(() => {
    clearTimer();
    startTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / STORY_DURATION) * 100, 100);
      setProgress(pct);

      if (pct >= 100) {
        goNext();
      }
    }, 50);

    return clearTimer;
  }, [groupIndex, storyIndex, clearTimer, goNext]);

  // Mark as viewed
  useEffect(() => {
    if (currentStory) {
      onViewed(currentStory.id);
    }
  }, [currentStory, onViewed]);

  // Keyboard control
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goPrev();
      if (e.key === 'ArrowLeft') goNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, goNext, goPrev]);

  if (!currentGroup || !currentStory) return null;

  // Pick background for text stories
  const textBg = currentStory.type === 'text'
    ? TEXT_BG_COLORS[currentStory.id.charCodeAt(currentStory.id.length - 1) % TEXT_BG_COLORS.length]
    : undefined;

  return (
    <div className="story-viewer" onClick={onClose}>
      <div className="story-viewer__container" onClick={(e) => e.stopPropagation()}>
        {/* Progress bars */}
        <div className="story-viewer__progress-bar">
          {currentGroup.statuses.map((s, i) => (
            <div key={s.id} className="story-viewer__progress-segment">
              <div
                className="story-viewer__progress-fill"
                style={{
                  width: i < storyIndex ? '100%' : i === storyIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="story-viewer__header">
          <div className="story-viewer__user-avatar">
            {currentGroup.user.avatar_url ? (
              <img src={currentGroup.user.avatar_url} alt={currentGroup.user.full_name} />
            ) : (
              <span style={{ fontSize: 14, fontWeight: 600, color: '#7C3AED' }}>
                {getInitials(currentGroup.user.full_name)}
              </span>
            )}
          </div>
          <div className="story-viewer__user-info">
            <div className="story-viewer__user-name">{currentGroup.user.full_name}</div>
            <div className="story-viewer__time">{timeAgo(currentStory.created_at)}</div>
          </div>
          <button className="story-viewer__close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div
          className={`story-viewer__content ${currentStory.type === 'text' ? 'story-viewer__content--text' : ''}`}
          style={currentStory.type === 'text' ? { background: textBg } : undefined}
        >
          {currentStory.type === 'text' ? (
            <p className="story-viewer__text">{currentStory.content}</p>
          ) : (
            <>
              <img
                className={`story-viewer__image ${
                  currentStory.display_mode === 'contain' ? 'story-viewer__image--contain' : 'story-viewer__image--cover'
                }`}
                src={currentStory.media_url || ''}
                alt="Story"
              />
              {currentStory.content && (
                <div className="story-viewer__caption">{currentStory.content}</div>
              )}
            </>
          )}
        </div>

        {/* Navigation touch zones */}
        <div className="story-viewer__nav story-viewer__nav--prev" onClick={goPrev} />
        <div className="story-viewer__nav story-viewer__nav--next" onClick={goNext} />
      </div>
    </div>
  );
}
