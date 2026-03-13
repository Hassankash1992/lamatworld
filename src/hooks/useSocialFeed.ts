'use client';

import { useState, useEffect, useCallback } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import { useAuth } from '@/components/providers/AuthProvider';
import type { Post, PostComment, UserStatusEntity, User } from '@/types';

export type PostWithAuthor = Post & { author: User; is_liked?: boolean };
export type CommentWithAuthor = PostComment & { author: User };
export type StatusWithAuthor = UserStatusEntity & { author: User };

// Group statuses by user
export interface UserStatusGroup {
  user: User;
  statuses: StatusWithAuthor[];
  hasUnread: boolean;
}

export function useSocialFeed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostWithAuthor[]>([]);
  const [statuses, setStatuses] = useState<StatusWithAuthor[]>([]);
  const [statusGroups, setStatusGroups] = useState<UserStatusGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostLoading, setIsPostLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    try {
      const dp = getDataProvider();
      const data = await dp.getPosts();
      setPosts(data);
    } catch (e: any) {
      setError(e.message || 'فشل تحميل المنشورات');
    }
  }, []);

  const fetchStatuses = useCallback(async () => {
    try {
      const dp = getDataProvider();
      const data = await dp.getStatuses();
      setStatuses(data);

      // Group by user
      const groupMap = new Map<string, UserStatusGroup>();
      data.forEach((s) => {
        if (!groupMap.has(s.user_id)) {
          groupMap.set(s.user_id, {
            user: s.author,
            statuses: [],
            hasUnread: false,
          });
        }
        const group = groupMap.get(s.user_id)!;
        group.statuses.push(s);
        if (user && !s.viewers.includes(user.id)) {
          group.hasUnread = true;
        }
      });

      // Put current user first
      const groups = Array.from(groupMap.values());
      if (user) {
        groups.sort((a, b) => {
          if (a.user.id === user.id) return -1;
          if (b.user.id === user.id) return 1;
          if (a.hasUnread && !b.hasUnread) return -1;
          if (!a.hasUnread && b.hasUnread) return 1;
          return 0;
        });
      }
      setStatusGroups(groups);
    } catch (e: any) {
      setError(e.message || 'فشل تحميل الحالات');
    }
  }, [user]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchPosts(), fetchStatuses()]);
    setIsLoading(false);
  }, [fetchPosts, fetchStatuses]);

  useEffect(() => {
    if (user) {
      refresh();
    }
  }, [user, refresh]);

  // Post actions
  const createPost = useCallback(async (content: string, attachments?: string[]) => {
    if (!user) return;
    setIsPostLoading(true);
    try {
      const dp = getDataProvider();
      await dp.createPost({ author_id: user.id, content, attachments });
      await fetchPosts();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsPostLoading(false);
    }
  }, [user, fetchPosts]);

  const toggleLike = useCallback(async (postId: string, isLiked: boolean) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      if (isLiked) {
        await dp.unlikePost(postId, user.id);
      } else {
        await dp.likePost(postId, user.id);
      }
      await fetchPosts();
    } catch (e: any) {
      setError(e.message);
    }
  }, [user, fetchPosts]);

  const addComment = useCallback(async (postId: string, content: string) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      await dp.createPostComment({ post_id: postId, author_id: user.id, content });
      await fetchPosts();
    } catch (e: any) {
      setError(e.message);
    }
  }, [user, fetchPosts]);

  const updatePost = useCallback(async (postId: string, data: Partial<Post>) => {
    try {
      const dp = getDataProvider();
      await dp.updatePost(postId, data);
      await fetchPosts();
    } catch (e: any) {
      setError(e.message);
    }
  }, [fetchPosts]);

  const deletePost = useCallback(async (postId: string) => {
    try {
      const dp = getDataProvider();
      await dp.deletePost(postId);
      await fetchPosts();
    } catch (e: any) {
      setError(e.message);
    }
  }, [fetchPosts]);

  const getPostComments = useCallback(async (postId: string): Promise<CommentWithAuthor[]> => {
    try {
      const dp = getDataProvider();
      return await dp.getPostComments(postId);
    } catch {
      return [];
    }
  }, []);

  // Status actions
  const createStatus = useCallback(async (data: Partial<UserStatusEntity>) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      await dp.createStatus({ ...data, user_id: user.id });
      await fetchStatuses();
    } catch (e: any) {
      setError(e.message);
    }
  }, [user, fetchStatuses]);

  const markStatusViewed = useCallback(async (statusId: string) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      await dp.viewStatus(statusId, user.id);
    } catch {}
  }, [user]);

  const deleteStatus = useCallback(async (statusId: string) => {
    try {
      const dp = getDataProvider();
      await dp.deleteStatus(statusId);
      await fetchStatuses();
    } catch (e: any) {
      setError(e.message);
    }
  }, [fetchStatuses]);

  return {
    posts,
    statuses,
    statusGroups,
    isLoading,
    isPostLoading,
    error,
    refresh,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    addComment,
    getPostComments,
    createStatus,
    markStatusViewed,
    deleteStatus,
  };
}
