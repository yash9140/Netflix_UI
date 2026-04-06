// ===== API Configuration =====
// Base URL for the free IMDb API
export const API_BASE_URL = 'https://api.imdbapi.dev';

// Title type constants matching the API enum
export const TITLE_TYPES = {
  MOVIE: 'MOVIE',
  TV_SERIES: 'TV_SERIES',
  TV_MINI_SERIES: 'TV_MINI_SERIES',
  TV_SPECIAL: 'TV_SPECIAL',
  TV_MOVIE: 'TV_MOVIE',
  SHORT: 'SHORT',
  VIDEO: 'VIDEO',
  VIDEO_GAME: 'VIDEO_GAME',
};

// Sort options for list queries
export const SORT_OPTIONS = {
  POPULARITY: 'SORT_BY_POPULARITY',
  RELEASE_DATE: 'SORT_BY_RELEASE_DATE',
  USER_RATING: 'SORT_BY_USER_RATING',
  RATING_COUNT: 'SORT_BY_USER_RATING_COUNT',
  YEAR: 'SORT_BY_YEAR',
};

// Navigation items for the Navbar
export const NAV_ITEMS = [
  { label: 'Home', path: '/', filter: null },
  { label: 'TV Shows', path: '/?category=tv', filter: [TITLE_TYPES.TV_SERIES, TITLE_TYPES.TV_MINI_SERIES] },
  { label: 'Movies', path: '/?category=movies', filter: [TITLE_TYPES.MOVIE] },
  { label: 'Video Games', path: '/?category=games', filter: [TITLE_TYPES.VIDEO_GAME] },
];

// Row definitions for the Home page — each row fetches titles by type
export const HOME_ROWS = [
  {
    id: 'trending',
    title: '🔥 Trending Now',
    params: { sortBy: SORT_OPTIONS.POPULARITY },
  },
  {
    id: 'movies',
    title: '🎬 Popular Movies',
    params: { types: TITLE_TYPES.MOVIE, sortBy: SORT_OPTIONS.POPULARITY },
  },
  {
    id: 'tvshows',
    title: '📺 TV Shows',
    params: { types: TITLE_TYPES.TV_SERIES, sortBy: SORT_OPTIONS.POPULARITY },
  },
  {
    id: 'games',
    title: '🎮 Video Games',
    params: { types: TITLE_TYPES.VIDEO_GAME, sortBy: SORT_OPTIONS.POPULARITY },
  },
];

// Fallback poster when image is missing
export const FALLBACK_POSTER = 'data:image/svg+xml;base64,' + btoa(`
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
  <rect width="300" height="450" fill="#232323"/>
  <text x="150" y="225" text-anchor="middle" fill="#808080" font-family="Inter,sans-serif" font-size="16">No Image</text>
</svg>`);

// Local storage keys
export const LS_KEYS = {
  AUTH: 'netflix_auth',
  CACHE: 'netflix_api_cache',
};
