import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Row from '../components/Row';
import Loader from '../components/Loader';
import MovieCard from '../components/MovieCard';
import { fetchTitles } from '../utils/api';
import { HOME_ROWS, NAV_ITEMS, FALLBACK_POSTER, SORT_OPTIONS } from '../utils/constants';

/**
 * Home Page — Netflix-style homepage with:
 * 1. Hero banner featuring a top-rated title
 * 2. Category rows (Trending, Movies, TV Shows, Video Games)
 * 3. Dynamic filtering via navbar category links
 * 4. Infinite scroll when a specific category is selected
 */
export default function Home() {
  const location = useLocation();
  const category = new URLSearchParams(location.search).get('category');

  // ===== Hero Banner State =====
  const [heroTitle, setHeroTitle] = useState(null);
  const [heroLoading, setHeroLoading] = useState(true);

  // ===== Category Filter State (for filtered views) =====
  const [filteredTitles, setFilteredTitles] = useState([]);
  const [filteredLoading, setFilteredLoading] = useState(false);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const observerRef = useRef(null);
  const loadMoreRef = useRef(null);

  // Determine the active nav item and its type filter
  const activeFilter = useMemo(() => {
    if (!category) return null;
    const navItem = NAV_ITEMS.find(n => n.path.includes(`category=${category}`));
    return navItem?.filter || null;
  }, [category]);

  // ===== Fetch Hero Title =====
  useEffect(() => {
    const controller = new AbortController();

    async function loadHero() {
      try {
        setHeroLoading(true);
        const data = await fetchTitles({
          sortBy: SORT_OPTIONS.POPULARITY,
          minVoteCount: 100000,
          minAggregateRating: 7.5,
        }, controller.signal);

        const titles = data.titles || [];
        // Pick a random top title for the hero
        if (titles.length > 0) {
          const randomIndex = Math.floor(Math.random() * Math.min(titles.length, 5));
          setHeroTitle(titles[randomIndex]);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Failed to load hero:', err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setHeroLoading(false);
        }
      }
    }

    loadHero();
    return () => controller.abort();
  }, []);

  // ===== Fetch Filtered Titles when category changes =====
  useEffect(() => {
    if (!activeFilter) {
      setFilteredTitles([]);
      return;
    }

    const controller = new AbortController();

    async function loadFiltered() {
      setFilteredLoading(true);
      setNextPageToken(null);
      try {
        const data = await fetchTitles({
          types: activeFilter,
          sortBy: SORT_OPTIONS.POPULARITY,
        }, controller.signal);
        if (!controller.signal.aborted) {
          setFilteredTitles(data.titles || []);
          setNextPageToken(data.nextPageToken || null);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Failed to load filtered titles:', err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setFilteredLoading(false);
        }
      }
    }

    loadFiltered();
    return () => controller.abort();
  }, [activeFilter]);

  // ===== Infinite Scroll: Load more when sentinel is visible =====
  const loadMore = useCallback(async () => {
    if (!nextPageToken || loadingMore || !activeFilter) return;

    setLoadingMore(true);
    try {
      const data = await fetchTitles({
        types: activeFilter,
        sortBy: SORT_OPTIONS.POPULARITY,
        pageToken: nextPageToken,
      });
      setFilteredTitles(prev => [...prev, ...(data.titles || [])]);
      setNextPageToken(data.nextPageToken || null);
    } catch (err) {
      console.error('Failed to load more:', err);
    } finally {
      setLoadingMore(false);
    }
  }, [nextPageToken, loadingMore, activeFilter]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!activeFilter) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '400px' }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }
    observerRef.current = observer;

    return () => observer.disconnect();
  }, [loadMore, activeFilter]);

  // ===== Rows config (memoized to prevent re-renders) =====
  const rowConfigs = useMemo(() =>
    HOME_ROWS.map(row => ({
      ...row,
      params: { ...row.params },
    })),
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen pb-16"
    >
      {/* ===== HERO BANNER ===== */}
      {heroLoading ? (
        <Loader type="hero" />
      ) : heroTitle ? (
        <div className="relative w-full h-[85vh] mb-4">
          {/* Hero Background Image */}
          <div className="absolute inset-0">
            <img
              src={heroTitle.primaryImage?.url || FALLBACK_POSTER}
              alt={heroTitle.primaryTitle}
              className="w-full h-full object-cover"
            />
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-netflix-black/90 via-netflix-black/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-netflix-black to-transparent" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 flex flex-col justify-end h-full px-4 md:px-12 pb-24 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <span className="inline-block px-3 py-1 bg-netflix-red/90 text-white text-xs font-bold 
                               rounded-sm mb-4 tracking-wider uppercase">
                🔥 Today's Top Pick
              </span>
              <h1 className="text-4xl md:text-6xl font-black text-white mb-4 text-shadow-hero leading-tight">
                {heroTitle.primaryTitle}
              </h1>
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                {heroTitle.rating?.aggregateRating && (
                  <span className="flex items-center gap-1 text-yellow-400 font-semibold text-sm">
                    ⭐ {heroTitle.rating.aggregateRating.toFixed(1)}
                  </span>
                )}
                {heroTitle.startYear && (
                  <span className="text-netflix-light/70 text-sm">{heroTitle.startYear}</span>
                )}
                {heroTitle.genres?.slice(0, 3).map((genre, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 bg-white/10 rounded-full text-netflix-light">
                    {genre}
                  </span>
                ))}
                {heroTitle.runtimeSeconds && (
                  <span className="text-xs text-netflix-light/60">
                    {Math.floor(heroTitle.runtimeSeconds / 60)}m
                  </span>
                )}
              </div>
              {heroTitle.plot && (
                <p className="text-sm md:text-base text-netflix-light/80 line-clamp-3 mb-6 max-w-lg leading-relaxed">
                  {heroTitle.plot}
                </p>
              )}
              <div className="flex gap-3">
                <button className="flex items-center gap-2 px-6 py-2.5 bg-white text-netflix-black 
                                   font-bold rounded-md hover:bg-white/85 transition-all cursor-pointer
                                   active:scale-95">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Play
                </button>
                <button className="flex items-center gap-2 px-6 py-2.5 bg-netflix-gray/40 text-white 
                                   font-semibold rounded-md hover:bg-netflix-gray/60 transition-all cursor-pointer
                                   active:scale-95 backdrop-blur-sm">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  More Info
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      ) : null}

      {/* ===== CONTENT AREA ===== */}
      <AnimatePresence mode="wait">
        {activeFilter ? (
          /* ===== FILTERED GRID VIEW ===== */
          <motion.div
            key="filtered"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="px-4 md:px-12"
          >
            <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
              {NAV_ITEMS.find(n => n.path.includes(`category=${category}`))?.label || 'Browse'}
            </h2>

            {filteredLoading ? (
              <Loader type="card" count={18} />
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
                  {filteredTitles.map((title) => (
                    <MovieCard key={title.id} title={title} />
                  ))}
                </div>

                {/* Infinite scroll sentinel */}
                {nextPageToken && (
                  <div ref={loadMoreRef} className="flex justify-center py-8">
                    {loadingMore ? (
                      <div className="w-8 h-8 border-3 border-netflix-red border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <div className="h-4" />
                    )}
                  </div>
                )}

                {!nextPageToken && filteredTitles.length > 0 && (
                  <p className="text-center text-netflix-gray text-sm py-8">
                    You've reached the end 🎬
                  </p>
                )}
              </>
            )}
          </motion.div>
        ) : (
          /* ===== HOME ROWS VIEW ===== */
          <motion.div
            key="rows"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {rowConfigs.map((row) => (
              <Row
                key={row.id}
                title={row.title}
                params={row.params}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
