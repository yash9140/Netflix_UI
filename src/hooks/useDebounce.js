import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for debouncing a value.
 * Returns the debounced value which only updates after the specified delay
 * since the last change.
 *
 * @param {*} value - The value to debounce
 * @param {number} delay - Debounce delay in ms (default: 400)
 * @returns {*} The debounced value
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: clear timeout if value or delay changes before it fires
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
