import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@clerk/clerk-react';
import { AuthMeError, authMeQueryKey, getAuthMe, isTransientAuthMeError } from '@apis/auth';

export function useAuthMe() {
  const { getToken, isSignedIn, isLoaded, userId } = useAuth();

  return useQuery({
    queryKey: authMeQueryKey(userId),
    enabled: isLoaded && isSignedIn === true && Boolean(userId),
    // Keep the shared request alive across a temporary observer unmount (including StrictMode).
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new AuthMeError('로그인 인증을 확인하지 못했습니다. 다시 시도해 주세요.', 401);
      return getAuthMe(token);
    },
    staleTime: 60_000,
    retry: (failureCount, error) => {
      if (!isTransientAuthMeError(error)) return false;
      return failureCount < (error instanceof AuthMeError && error.status === 429 ? 3 : 1);
    },
    retryDelay: (attempt, error) => {
      const baseDelay = error instanceof AuthMeError && error.status === 429 ? 2000 : 1000;
      const backoff = baseDelay * 2 ** attempt;
      return error instanceof AuthMeError ? Math.max(backoff, error.retryAfterMs ?? 0) : backoff;
    },
  });
}
