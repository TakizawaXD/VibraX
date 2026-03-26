// Performance Cache to avoid redundant network requests
const CACHE = {};

/**
 * Searches the iTunes API for music
 * @param {string} query - The search term
 * @param {number} limit - Max results
 * @returns {Promise<Array>} Array of parsed track objects
 */
export async function searchMusic(query, limit = 18) {
  if (!query) return [];
  
  const cacheKey = `search_${query}_${limit}`;
  if (CACHE[cacheKey]) return CACHE[cacheKey];

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${limit}`;
    const response = await fetch(url);
    const data = await response.json();
    
    const results = data.results
      .filter(track => track.previewUrl) // Ensuring audio preview exists
      .map(track => ({
        id: track.trackId,
        title: track.trackName,
        artist: track.artistName,
        // iTunes returns 100x100 covers, replacing string fetches HD (600x600) covers
        cover: track.artworkUrl100 ? track.artworkUrl100.replace('100x100bb', '600x600bb') : 'https://via.placeholder.com/600',
        audio: track.previewUrl
      }));
      
    // Save to memory cache
    CACHE[cacheKey] = results;
    return results;
  } catch (error) {
    console.error("iTunes API Error:", error);
    return [];
  }
}

/**
 * Maps a tag to a search query to maintain compatibility with the sidebar logic
 */
export async function fetchByTag(tag, limit = 12) {
  return await searchMusic(tag, limit);
}

/**
 * Fetches default content to populate the dashboard on load
 */
export async function fetchTrends() {
  return await searchMusic("global top hits", 12);
}

export async function fetchForYou() {
  return await searchMusic("synthwave retro", 6);
}
