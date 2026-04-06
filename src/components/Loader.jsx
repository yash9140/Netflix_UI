import React, { memo } from 'react';

/**
 * Skeleton loading placeholder — creates a shimmer effect.
 * Used while data is being fetched.
 */
const Loader = memo(function Loader({ count = 6, type = 'card' }) {
  if (type === 'hero') {
    return (
      <div className="relative w-full h-[85vh] skeleton" />
    );
  }

  if (type === 'row') {
    return (
      <div className="px-4 md:px-12 mb-8">
        <div className="skeleton h-7 w-48 mb-4 rounded" />
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className="skeleton flex-shrink-0 rounded-md"
              style={{ width: '180px', height: '270px' }}
            />
          ))}
        </div>
      </div>
    );
  }

  // Grid skeleton (for search results)
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 px-4 md:px-12">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton rounded-md" style={{ aspectRatio: '2/3' }} />
      ))}
    </div>
  );
});

export default Loader;
