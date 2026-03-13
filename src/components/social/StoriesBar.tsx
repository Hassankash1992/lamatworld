'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import type { UserStatusGroup } from '@/hooks/useSocialFeed';

interface StoriesBarProps {
  groups: UserStatusGroup[];
  currentUserId?: string;
  onStoryClick: (groupIndex: number) => void;
  onAddStory: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
}

export default function StoriesBar({ groups, currentUserId, onStoryClick, onAddStory }: StoriesBarProps) {
  return (
    <div className="stories-bar">
      {/* Add story button */}
      <div className="stories-bar__add" onClick={onAddStory}>
        <div className="stories-bar__add-avatar">
          <Plus size={24} />
        </div>
        <span className="stories-bar__add-label">إضافة حالة</span>
      </div>

      {/* Story items */}
      {groups.map((group, index) => {
        if (!group.user) return null;
        return (
          <div
            key={group.user.id}
            className="stories-bar__item"
            onClick={() => onStoryClick(index)}
          >
          <div
            className={`stories-bar__avatar-ring ${
              group.hasUnread ? 'stories-bar__avatar-ring--unread' : ''
            }`}
          >
            <div className="stories-bar__avatar-inner">
              {(() => {
                const latestImageStatus = group.statuses.find(s => s.type === 'image');
                const thumbnailUrl = latestImageStatus?.media_url || group.user.avatar_url;
                
                if (thumbnailUrl) {
                  return <img src={thumbnailUrl} alt={group.user.full_name} />;
                }
                
                return (
                  <span className="stories-bar__avatar-initials">
                    {getInitials(group.user.full_name)}
                  </span>
                );
              })()}
            </div>
          </div>
          <span className="stories-bar__username">
            {group.user.id === currentUserId ? 'حالتي' : group.user.full_name.split(' ')[0]}
          </span>
          </div>
        );
      })}

      {groups.length === 0 && (
        <div style={{ padding: '8px 16px', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
          لا توجد حالات حالياً
        </div>
      )}
    </div>
  );
}
