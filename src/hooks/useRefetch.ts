'use client';

import { useCallback, useTransition } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Triggers a soft data refresh for server components without a full navigation.
 * Wrap mutations with the returned `refetch` to pull fresh server data while
 * preserving all client-side state.
 */
export function useRefetch() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const refetch = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  return { refetch, isPending };
}
