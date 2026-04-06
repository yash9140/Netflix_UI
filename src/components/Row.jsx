import React, { memo, useRef, useCallback, useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MovieCard from './MovieCard';
import Loader from './Loader';
import { fetchTitles } from '../utils/api';

/**
 * Row — A horizontally scrolling row of MovieCards.
 * Fetches its own data based on provided params.
 * Uses Intersection Observer to only load when visible (lazy row loading).
 */
const Row = memo(function Row({ title, params, onCardClick }) {
  const scrollRef = useRef(null);
  const sentinelRef = useRef(null);
  const [titles, setTitles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  // Intersection Observer: only fetch when the row scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // Only trigger once
        }
      },
      { rootMargin: '200px' } // Start loading 200px before visible
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Fetch data when row becomes visible
  useEffect(() => {
    if (!isVisible) return;

    const controller = new AbortController();

    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchTitles(params, controller.signal);
        setTitles(data.titles || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => controller.abort();
  }, [isVisible, params]);

  // Smooth horizontal scroll with arrow buttons
  const scroll = useCallback((direction) => {
    if (scrollRef.current) {
      const amount = direction === 'left' ? -600 : 600;
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  }, []);

  return (
    <div ref={sentinelRef} className="mb-8 relative group/row">
      {/* Row Title */}
      <h2 className="text-lg md:text-xl font-bold text-netflix-white px-4 md:px-12 mb-3">
        {title}
      </h2>

      {loading ? (
        <Loader type="row" />
      ) : error ? (
        <p className="px-4 md:px-12 text-netflix-gray text-sm">
          Failed to load: {error}
        </p>
      ) : titles.length === 0 ? (
        <p className="px-4 md:px-12 text-netflix-gray text-sm">
          No titles found.
        </p>
      ) : (
        <div className="relative">
          {/* Left Arrow */}
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-0 bottom-8 z-20 w-10 md:w-12
                       bg-gradient-to-r from-netflix-black/80 to-transparent
                       flex items-center justify-center
                       opacity-0 group-hover/row:opacity-100 transition-opacity duration-300
                       cursor-pointer"
            aria-label="Scroll left"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Scrollable Row */}
          <div
            ref={scrollRef}
            className="flex gap-2 px-4 md:px-12 overflow-x-auto row-scroll scroll-smooth"
          >
            {titles.map((item) => (
              <MovieCard
                key={item.id}
                title={item}
                onClick={() => onCardClick?.(item)}
              />
            ))}
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-0 bottom-8 z-20 w-10 md:w-12
                       bg-gradient-to-l from-netflix-black/80 to-transparent
                       flex items-center justify-center
                       opacity-0 group-hover/row:opacity-100 transition-opacity duration-300
                       cursor-pointer"
            aria-label="Scroll right"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
});

export default Row;
