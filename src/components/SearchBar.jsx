import React, { memo, useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { searchTitles } from '../utils/api';
import { FALLBACK_POSTER } from '../utils/constants';

/**
 * SearchBar — Expandable search input with debounced suggestions dropdown.
 * Uses AbortController to cancel stale requests when user keeps typing.
 */
const SearchBar = memo(function SearchBar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  const abortRef = useRef(null);

  const debouncedQuery = useDebounce(query, 400);

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    // Abort previous request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    async function fetchSuggestions() {
      setLoading(true);
      try {
        const data = await searchTitles(debouncedQuery.trim(), 8, controller.signal);
        if (!controller.signal.aborted) {
          setSuggestions(data.titles || []);
          setShowDropdown(true);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchSuggestions();
    return () => controller.abort();
  }, [debouncedQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
        if (!query) setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [query]);

  const handleToggle = useCallback(() => {
    setIsOpen(prev => {
      if (!prev) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      return !prev;
    });
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowDropdown(false);
    }
  }, [query, navigate]);

  const handleSuggestionClick = useCallback((item) => {
    navigate(`/search?q=${encodeURIComponent(item.primaryTitle || item.originalTitle)}`);
    setShowDropdown(false);
    setQuery('');
    setIsOpen(false);
  }, [navigate]);

  return (
    <div ref={wrapperRef} className="relative flex items-center">
      {/* Search Icon Button */}
      {!isOpen && (
        <button
          onClick={handleToggle}
          className="text-white hover:text-netflix-light transition-colors cursor-pointer"
          aria-label="Open search"
          id="search-toggle-btn"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      )}

      {/* Expanded Search Input */}
      {isOpen && (
        <form onSubmit={handleSubmit} className="flex items-center">
          <div className="flex items-center bg-netflix-black/90 border border-netflix-gray/50 rounded px-3 py-1.5
                          animate-[slideIn_0.2s_ease-out]">
            <svg className="w-4 h-4 text-netflix-gray mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Titles, people, genres..."
              className="bg-transparent text-white text-sm w-40 md:w-64 outline-none placeholder-netflix-gray"
              id="search-input"
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(''); setSuggestions([]); setShowDropdown(false); }}
                className="text-netflix-gray hover:text-white ml-1 cursor-pointer"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </form>
      )}

      {/* Suggestions Dropdown */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full right-0 mt-2 w-72 md:w-96 bg-netflix-dark/95 backdrop-blur-lg
                        border border-netflix-gray/20 rounded-lg shadow-2xl overflow-hidden z-50
                        max-h-[400px] overflow-y-auto">
          {suggestions.map((item) => (
            <button
              key={item.id}
              onClick={() => handleSuggestionClick(item)}
              className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-white/10 transition-colors text-left cursor-pointer"
            >
              <img
                src={item.primaryImage?.url || FALLBACK_POSTER}
                alt={item.primaryTitle}
                className="w-10 h-14 object-cover rounded flex-shrink-0"
                loading="lazy"
              />
              <div className="min-w-0">
                <p className="text-sm text-white truncate font-medium">
                  {item.primaryTitle || item.originalTitle}
                </p>
                <p className="text-xs text-netflix-gray">
                  {item.startYear && `${item.startYear}`}
                  {item.type && ` · ${item.type.replace(/_/g, ' ')}`}
                  {item.rating?.aggregateRating && ` · ⭐ ${item.rating.aggregateRating.toFixed(1)}`}
                </p>
              </div>
            </button>
          ))}

          {/* View all results */}
          <button
            onClick={handleSubmit}
            className="w-full px-4 py-3 text-sm text-netflix-light hover:bg-white/10 
                       border-t border-netflix-gray/20 transition-colors cursor-pointer text-center"
          >
            View all results for "<span className="text-white font-medium">{query}</span>"
          </button>
        </div>
      )}

      {/* Loading indicator in dropdown */}
      {showDropdown && loading && suggestions.length === 0 && (
        <div className="absolute top-full right-0 mt-2 w-72 md:w-96 bg-netflix-dark/95 backdrop-blur-lg
                        border border-netflix-gray/20 rounded-lg shadow-2xl p-4 z-50">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-netflix-red border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-netflix-gray">Searching...</span>
          </div>
        </div>
      )}
    </div>
  );
});

export default SearchBar;
