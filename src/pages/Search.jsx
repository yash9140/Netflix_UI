import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import MovieCard from '../components/MovieCard';
import Loader from '../components/Loader';
import { searchTitles, fetchTitles, fetchTitleById } from '../utils/api';
import { useDebounce } from '../hooks/useDebounce';
import { FALLBACK_POSTER } from '../utils/constants';

/**
 * Search Page — Full search results page with:
 * - Text search via the IMDb search endpoint
 * - Filter by title ID (tt-prefixed)
 * - Filter by release year
 * - Debounced input
 * - Responsive grid layout
 */
export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [yearFilter, setYearFilter] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedQuery = useDebounce(query, 400);
  const debouncedYear = useDebounce(yearFilter, 600);
  const abortRef = useRef(null);

  // Determine search type
  const searchType = useMemo(() => {
    const trimmed = debouncedQuery.trim().toLowerCase();
    if (/^tt\d+$/i.test(trimmed)) return 'id';
    return 'text';
  }, [debouncedQuery]);

  // Execute search when debounced values change
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 2) {
      if (debouncedQuery.trim().length === 0) {
        setResults([]);
        setHasSearched(false);
      }
      return;
    }

    // Abort previous request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    async function executeSearch() {
      setLoading(true);
      setError(null);
      setHasSearched(true);

      try {
        let data;

        if (searchType === 'id') {
          const title = await fetchTitleById(debouncedQuery.trim(), controller.signal);
          data = title ? [title] : [];
        } else {
          const response = await searchTitles(debouncedQuery.trim(), 50, controller.signal);
          data = response.titles || [];
        }

        // Apply year filter if provided
        if (debouncedYear && !isNaN(parseInt(debouncedYear))) {
          const yearNum = parseInt(debouncedYear);
          data = data.filter(t => t.startYear === yearNum);
        }

        if (!controller.signal.aborted) {
          setResults(data);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Search failed');
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    executeSearch();

    // Update URL params silently
    setSearchParams({ q: debouncedQuery.trim() }, { replace: true });

    return () => controller.abort();
  }, [debouncedQuery, debouncedYear, searchType]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="relative z-0 min-h-screen bg-netflix-black"
    >
      {/* Spacer for fixed navbar */}
      <div className="h-[68px]" />

      {/* Search Header — sticky below navbar */}
      <div className="sticky top-[68px] z-30 bg-netflix-black/95 backdrop-blur-md border-b border-white/5 pb-5 pt-6 px-4 md:px-12">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-5">Search</h1>

          {/* Search Inputs */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Main search input */}
            <div className="relative flex-1">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-netflix-gray pointer-events-none"
                   fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title or IMDb ID (e.g. tt0111161)..."
                className="w-full pl-12 pr-10 py-3.5 bg-netflix-card/60 border border-netflix-gray/20
                           rounded-xl text-white text-sm outline-none
                           focus:border-netflix-red/50 focus:ring-2 focus:ring-netflix-red/20
                           transition-all duration-200 placeholder-netflix-gray"
                id="search-page-input"
                autoFocus
              />
              {query && (
                <button
                  onClick={() => { setQuery(''); setResults([]); setHasSearched(false); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center
                             rounded-full bg-netflix-gray/30 hover:bg-netflix-gray/50 
                             text-netflix-light text-xs transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Year filter */}
            <div className="relative">
              <input
                type="number"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                placeholder="Year"
                min="1900"
                max="2030"
                className="w-full sm:w-32 px-4 py-3.5 bg-netflix-card/60 border border-netflix-gray/20
                           rounded-xl text-white text-sm outline-none
                           focus:border-netflix-red/50 focus:ring-2 focus:ring-netflix-red/20
                           transition-all duration-200 placeholder-netflix-gray"
                id="year-filter-input"
              />
            </div>
          </div>

          {/* Search type indicator */}
          {debouncedQuery.trim().length >= 2 && (
            <p className="mt-2.5 text-xs text-netflix-gray flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-netflix-red animate-pulse" />
              Searching by {searchType === 'id' ? 'IMDb ID' : 'title'}
              {debouncedYear && ` · Year: ${debouncedYear}`}
            </p>
          )}
        </div>
      </div>

      {/* Results Area */}
      <div className="px-4 md:px-12 pt-6 pb-16">
        {loading ? (
          <Loader type="card" count={12} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <p className="text-netflix-light text-base font-medium mb-1">Search failed</p>
            <p className="text-netflix-gray text-sm mb-5">{error}</p>
            <button
              onClick={() => setQuery(query + ' ')}
              className="px-6 py-2.5 bg-netflix-red hover:bg-netflix-red-hover text-white
                         text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : results.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-sm text-netflix-gray mb-5">
              <span className="text-white font-semibold">{results.length}</span> result{results.length !== 1 ? 's' : ''}
              {debouncedQuery && <> for "<span className="text-netflix-light">{debouncedQuery.trim()}</span>"</>}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
              {results.map((title) => (
                <MovieCard key={title.id} title={title} />
              ))}
            </div>
          </motion.div>
        ) : hasSearched ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-20 h-20 rounded-full bg-netflix-card/50 flex items-center justify-center mb-5">
              <svg className="w-10 h-10 text-netflix-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <p className="text-netflix-light text-base font-medium mb-1">No results found</p>
            <p className="text-netflix-gray text-sm">
              No matches for "<span className="text-netflix-light">{debouncedQuery.trim()}</span>"
            </p>
            <p className="text-netflix-gray/50 text-xs mt-2">
              Try different keywords, an IMDb ID, or adjust the year filter
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-netflix-red/10 to-netflix-card/40
                            flex items-center justify-center mb-5 ring-1 ring-white/5">
              <svg className="w-12 h-12 text-netflix-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-2.625 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-1.5A1.125 1.125 0 0118 18.375M20.625 4.5H3.375m17.25 0c.621 0 1.125.504 1.125 1.125M20.625 4.5h-1.5C18.504 4.5 18 5.004 18 5.625m3.75 0v1.5c0 .621-.504 1.125-1.125 1.125M3.375 4.5c-.621 0-1.125.504-1.125 1.125M3.375 4.5h1.5C5.496 4.5 6 5.004 6 5.625m-3.75 0v1.5c0 .621.504 1.125 1.125 1.125m0 0h1.5m-1.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m1.5-3.75C5.496 8.25 6 7.746 6 7.125v-1.5M4.875 8.25C5.496 8.25 6 8.754 6 9.375v1.5m0-5.25v5.25m0-5.25C6 5.004 6.504 4.5 7.125 4.5h9.75c.621 0 1.125.504 1.125 1.125m1.125 2.625h1.5m-1.5 0A1.125 1.125 0 0118 7.125v-1.5m1.125 2.625c-.621 0-1.125.504-1.125 1.125v1.5m2.625-2.625c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125M18 5.625v5.25M7.125 12h9.75m-9.75 0A1.125 1.125 0 016 10.875M7.125 12C6.504 12 6 12.504 6 13.125m0-2.25C6 11.496 5.496 12 4.875 12M18 10.875c0 .621-.504 1.125-1.125 1.125M18 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m-12 5.25v-5.25m0 5.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125m-12 0v-1.5c0-.621-.504-1.125-1.125-1.125M18 18.375v-5.25m0 5.25v-1.5c0-.621.504-1.125 1.125-1.125M18 13.125v1.5c0 .621.504 1.125 1.125 1.125M18 13.125c0-.621.504-1.125 1.125-1.125M6 13.125v1.5c0 .621-.504 1.125-1.125 1.125M6 13.125C6 12.504 5.496 12 4.875 12m-1.5 0h1.5m-1.5 0c-.621 0-1.125-.504-1.125-1.125v-1.5c0-.621.504-1.125 1.125-1.125m1.5 2.625c0-.621-.504-1.125-1.125-1.125M19.5 12h1.125" />
              </svg>
            </div>
            <p className="text-netflix-light text-lg font-medium mb-1">Explore the library</p>
            <p className="text-netflix-gray text-sm text-center max-w-xs">
              Search by title name, IMDb ID <span className="text-netflix-light/50">(e.g. tt0111161)</span>, or filter by release year
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
