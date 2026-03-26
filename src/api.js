const CACHE = {};
const JAMENDO_ID = import.meta.env.VITE_JAMENDO_CLIENT_ID || '56a3adef';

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
    // Intentando Jamendo primero (mejor calidad y audio completo)
    const jamendoUrl = `https://api.jamendo.com/v3.0/tracks/?client_id=${JAMENDO_ID}&format=json&limit=${limit}&search=${encodeURIComponent(query)}&include=musicinfo&audioformat=mp32`;
    const response = await fetch(jamendoUrl);
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const results = data.results.map(track => ({
        id: track.id,
        title: track.name,
        artist: track.artist_name,
        cover: track.image || 'https://via.placeholder.com/600',
        audio: track.audio
      }));
      CACHE[cacheKey] = results;
      return results;
    }

    // Fallback a iTunes si Jamendo no devuelve nada
    const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${limit}`;
    const itunesRes = await fetch(itunesUrl);
    const itunesData = await itunesRes.json();
    
    const results = itunesData.results
      .filter(track => track.previewUrl)
      .map(track => ({
        id: track.trackId,
        title: track.trackName,
        artist: track.artistName,
        cover: track.artworkUrl100 ? track.artworkUrl100.replace('100x100bb', '600x600bb') : 'https://via.placeholder.com/600',
        audio: track.previewUrl
      }));
      
    CACHE[cacheKey] = results;
    return results;
  } catch (error) {
    console.error("Music API Error:", error);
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
