import { MutationCache, QueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.options.onError) return;
      const msg = error instanceof Error ? error.message : 'Action failed';
      useAuthStore.getState().addToast(msg, 'error');
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 minutes
      gcTime: 1000 * 60 * 10,   // 10 minutes
      retry: (failureCount, error: any) => {
        // Do not retry on 401, 403, 404, or 422
        if ([401, 403, 404, 422].includes(error?.status ?? error?.statusCode)) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
