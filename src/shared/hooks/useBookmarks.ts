import { createBookmark, deleteBookmark, getBookmarks, type BookmarkItem, type CreateBookmarkBody } from '@apis/bookmarks';
import { useAuth } from '@clerk/clerk-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

const bookmarkKey = (userId: string | null | undefined) => ['bookmarks', userId] as const;

export function useBookmarks(options?: { enabled?: boolean }) {
  const { getToken, isSignedIn, userId } = useAuth();

  return useQuery({
    queryKey: bookmarkKey(userId),
    queryFn: async ({ signal }): Promise<BookmarkItem[]> => {
      const token = await getToken();
      if (!token) throw new Error('북마크를 확인하려면 로그인해 주세요.');
      return getBookmarks(token, signal);
    },
    enabled: isSignedIn === true && Boolean(userId) && (options?.enabled ?? true),
    staleTime: 60_000,
  });
}

export function useChangeBookmark() {
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useCallback(async (
    target: CreateBookmarkBody,
    next: boolean,
    bookmarkId: number | undefined,
    token: string,
  ) => {
    const queryKey = bookmarkKey(userId);
    const matchesTarget = (item: BookmarkItem) => target.targetType === 'PROJECT'
      ? item.targetType === 'PROJECT' && item.targetId === target.targetId
      : item.targetType === 'DEVELOPER' && item.targetNickname === target.targetNickname;
    const existingId = queryClient.getQueryData<BookmarkItem[]>(queryKey)?.find(matchesTarget)?.bookmarkId ?? bookmarkId;
    let saved: BookmarkItem | undefined;
    if (next && existingId == null) {
      const result = await createBookmark(target, token);
      saved = { ...target, bookmarkId: result.bookmarkId, createdAt: new Date().toISOString() };
    } else if (!next && existingId != null) {
      await deleteBookmark(existingId, token);
    } else {
      return;
    }

    await queryClient.cancelQueries({ queryKey });
    queryClient.setQueryData<BookmarkItem[]>(queryKey, current => {
      if (!current) return undefined;
      const remaining = current.filter(item => !matchesTarget(item));
      return saved ? [saved, ...remaining] : remaining;
    });
    if (!queryClient.getQueryData(queryKey)) {
      await queryClient.invalidateQueries({ queryKey });
    }
  }, [queryClient, userId]);
}
