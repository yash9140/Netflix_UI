import React, { memo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FALLBACK_POSTER } from '../utils/constants';

/**
 * MovieCard — Displays a single title with poster, title, rating, and year.
 * Uses Intersection Observer (via parent) for lazy loading.
 * Memoized to prevent unnecessary re-renders in large lists.
 */
const MovieCard = memo(function MovieCard({ title, onClick }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const imageUrl = title?.primaryImage?.url || FALLBACK_POSTER;
  const displayTitle = title?.primaryTitle || title?.originalTitle || 'Untitled';
  const year = title?.startYear || '';
  const rating = title?.rating?.aggregateRating;
  const genres = title?.genres?.slice(0, 2) || [];

  const handleImgLoad = useCallback(() => setImgLoaded(true), []);
  const handleImgError = useCallback(() => {
    setImgError(true);
    setImgLoaded(true);
  }, []);

  return (
    <motion.div
      className="relative flex-shrink-0 w-[160px] md:w-[180px] group cursor-pointer"
      whileHover={{ scale: 1.08, zIndex: 10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${displayTitle}`}
    >
      {/* Poster Image */}
      <div className="relative aspect-[2/3] rounded-md overflow-hidden bg-netflix-dark">
        {!imgLoaded && (
          <div className="absolute inset-0 skeleton" />
        )}
        <img
          src={imgError ? FALLBACK_POSTER : imageUrl}
          alt={displayTitle}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
          onLoad={handleImgLoad}
          onError={handleImgError}
        />

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300 
                        flex flex-col justify-end p-3">
          <p className="text-sm font-semibold text-white truncate">{displayTitle}</p>
          <div className="flex items-center gap-2 mt-1">
            {rating && (
              <span className="text-xs font-medium text-yellow-400 flex items-center gap-0.5">
                ⭐ {rating.toFixed(1)}
              </span>
            )}
            {year && (
              <span className="text-xs text-netflix-gray">{year}</span>
            )}
          </div>
          {genres.length > 0 && (
            <div className="flex gap-1 mt-1.5 flex-wrap">
              {genres.map((genre, i) => (
                <span
                  key={i}
                  className="text-[10px] px-1.5 py-0.5 bg-white/15 rounded text-netflix-light"
                >
                  {genre}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Title below card (visible without hover) */}
      <p className="mt-2 text-xs text-netflix-light truncate group-hover:text-white transition-colors">
        {displayTitle}
      </p>
    </motion.div>
  );
});

export default MovieCard;
