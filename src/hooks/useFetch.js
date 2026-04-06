import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for fetching data with automatic AbortController handling.
 * Prevents memory leaks by aborting in-flight requests on unmount or re-fetch.
 *
 * @param {Function} fetchFn - Async function that takes (signal) and returns data
 * @param {Array} deps - Dependency array (re-fetches when these change)
 * @param {boolean} immediate - Whether to fetch immediately (default: true)
 * @returns {{ data, loading, error, refetch }}
 */
export function useFetch(fetchFn, deps = [], immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const execute = useCallback(async () => {
    // Abort any previous in-flight request
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const result = await fetchFn(controller.signal);
      // Only update state if this request wasn't aborted
      if (!controller.signal.aborted) {
        setData(result);
        setLoading(false);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'An error occurred');
        setLoading(false);
      }
    }
  }, [fetchFn]);

  useEffect(() => {
    if (immediate) {
      execute();
    }

    // Cleanup: abort on unmount
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, refetch: execute };
}
