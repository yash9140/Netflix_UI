import { API_BASE_URL, LS_KEYS } from './constants';

// ===== In-memory cache with TTL =====
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get a cached response or null if expired/missing
 */
function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

/**
 * Store data in cache with current timestamp
 */
function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
  // Limit cache size to prevent memory leaks
  if (cache.size > 200) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
}

/**
 * Generic fetch wrapper with AbortController support and caching.
 * @param {string} endpoint - The API endpoint (e.g., "/titles")
 * @param {Object} params - Query parameters
 * @param {AbortSignal} signal - AbortController signal for cancellation
 * @returns {Promise<Object>} - Parsed JSON response
 */
export async function apiFetch(endpoint, params = {}, signal = null) {
  const url = new URL(`${API_BASE_URL}${endpoint}`);

  // Append query params — handle arrays by adding multiple values
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach(v => url.searchParams.append(key, v));
    } else {
      url.searchParams.set(key, value);
    }
  });

  const cacheKey = url.toString();
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const response = await fetch(url.toString(), {
    signal,
    headers: { 'Accept': 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  setCache(cacheKey, data);
  return data;
}

/**
 * Fetch a paginated list of titles with optional filters.
 * @returns {Promise<{titles: Array, nextPageToken: string, totalCount: number}>}
 */
export async function fetchTitles(params = {}, signal) {
  return apiFetch('/titles', params, signal);
}

/**
 * Fetch a single title by its IMDb ID.
 * @param {string} titleId - e.g., "tt1234567"
 */
export async function fetchTitleById(titleId, signal) {
  return apiFetch(`/titles/${titleId}`, {}, signal);
}

/**
 * Search titles by query string.
 * @param {string} query - Search term
 * @param {number} limit - Max results (default 10, max 50)
 */
export async function searchTitles(query, limit = 10, signal) {
  return apiFetch('/search/titles', { query, limit }, signal);
}
