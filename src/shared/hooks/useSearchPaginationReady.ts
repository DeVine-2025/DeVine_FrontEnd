import { useEffect, useState } from 'react';

const SEARCH_PAGINATION_DELAY_MS = 300;

// Loaded results still use the live input. Only automatic paging waits.
export function useSearchPaginationReady(input: string) {
  const [settledInput, setSettledInput] = useState<string | null>(null);

  useEffect(() => {
    setSettledInput(null);
    if (!input.trim()) return;

    const timer = window.setTimeout(() => setSettledInput(input), SEARCH_PAGINATION_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [input]);

  return Boolean(input.trim()) && input === settledInput;
}
