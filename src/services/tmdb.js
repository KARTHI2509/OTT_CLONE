import { mockMovies } from "../data/mockData";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY?.trim();
const BASE_URL = "https://api.themoviedb.org/3";

// Helper to check if API is active
export const isApiConfigured = () => {
  return !!API_KEY;
};

// Check token format (V4 tokens are extremely long bearer tokens, V3 are 32-char keys)
const isBearerToken = API_KEY && API_KEY.length > 50;

const getFetchOptions = () => {
  if (isBearerToken) {
    return {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "accept": "application/json"
      }
    };
  }
  return {};
};

const getRequestUrl = (endpoint) => {
  const separator = endpoint.includes("?") ? "&" : "?";
  if (isBearerToken) {
    return `${BASE_URL}${endpoint}`;
  }
  return `${BASE_URL}${endpoint}${separator}api_key=${API_KEY}`;
};

// TMDB Genre ID dictionary
const GENRE_MAPPING = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
  10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western",
  10759: "Action & Adventure", 10762: "Kids", 10763: "News", 10764: "Reality",
  10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk", 10768: "War & Politics"
};

// Map TMDB response properties to unified frontend schema
const normalizeMovie = (item) => {
  const year = item.release_date
    ? new Date(item.release_date).getFullYear()
    : item.first_air_date
    ? new Date(item.first_air_date).getFullYear()
    : 2025;

  const title = item.title || item.name || item.original_name || item.original_title || "Untitled Selection";
  
  // Convert 10-point scale to Netflix-like Match rating
  const matchPercent = item.vote_average 
    ? `${Math.round(item.vote_average * 10)}% Match` 
    : "90% Match";

  // Map genre IDs to names
  const genres = item.genre_ids 
    ? item.genre_ids.map(id => GENRE_MAPPING[id]).filter(Boolean)
    : [];

  return {
    id: item.id,
    title,
    backdrop: item.backdrop_path 
      ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
      : "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1200&auto=format&fit=crop",
    poster: item.poster_path
      ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
      : "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=400&auto=format&fit=crop",
    description: item.overview || "No description available for this title at this time.",
    rating: item.adult ? "R" : "PG-13",
    duration: item.media_type === "tv" ? "TV Series" : matchPercent, // display match score or media type
    genres,
    year,
    director: "", // loaded dynamically via fetchCredits
    cast: []      // loaded dynamically via fetchCredits
  };
};

// Fallback resolver for mock database
const getMockFallback = (endpoint) => {
  if (endpoint.includes("/trending")) return mockMovies.trending;
  if (endpoint.includes("/discover/tv") || endpoint.includes("network")) return mockMovies.originals;
  if (endpoint.includes("/top_rated")) return mockMovies.topRated;
  if (endpoint.includes("with_genres=28")) return mockMovies.action;
  if (endpoint.includes("with_genres=35")) return mockMovies.comedy;
  return [...mockMovies.trending, ...mockMovies.originals, ...mockMovies.topRated];
};

// Core service to fetch lists
export const fetchRowData = async (endpoint) => {
  if (!isApiConfigured()) {
    return getMockFallback(endpoint);
  }

  try {
    const url = getRequestUrl(endpoint);
    const options = getFetchOptions();
    const response = await fetch(url, options);
    
    if (!response.ok) throw new Error("TMDB Response Error");
    
    const data = await response.json();
    return (data.results || []).map(normalizeMovie);
  } catch (error) {
    console.warn("TMDB fetch failed, falling back to mock database", error);
    return getMockFallback(endpoint);
  }
};

// Dynamic fetcher for Movie Cast and Director (X-Ray details)
export const fetchCredits = async (id, isTv = false) => {
  if (!isApiConfigured()) {
    // If offline, check if the movie exists in our mock data and return its metadata
    const allMock = [
      ...mockMovies.trending,
      ...mockMovies.originals,
      ...mockMovies.topRated,
      ...mockMovies.action,
      ...mockMovies.comedy
    ];
    const match = allMock.find(m => String(m.id) === String(id));
    if (match) {
      return { director: match.director, cast: match.cast };
    }
    return { director: "Unknown Director", cast: ["Key Cast Member"] };
  }

  try {
    const type = isTv ? "tv" : "movie";
    const url = getRequestUrl(`/${type}/${id}/credits`);
    const options = getFetchOptions();
    const response = await fetch(url, options);
    
    if (!response.ok) throw new Error("TMDB Credits Error");
    
    const data = await response.json();
    
    // Extract Director (crew members with Job === "Director")
    const directorObj = (data.crew || []).find(member => member.job === "Director");
    const director = directorObj ? directorObj.name : "Unknown Director";
    
    // Extract top 3 billing actors
    const cast = (data.cast || []).slice(0, 3).map(actor => actor.name);

    return { director, cast };
  } catch (error) {
    console.error("Failed to fetch credits from TMDB", error);
    return { director: "Unavailable", cast: [] };
  }
};

// Search multi-query (movies & shows)
export const searchMovies = async (query) => {
  if (!isApiConfigured()) {
    // Local mock search resolver
    const allMock = [
      ...mockMovies.trending,
      ...mockMovies.originals,
      ...mockMovies.topRated,
      ...mockMovies.action,
      ...mockMovies.comedy
    ];
    // Remove duplicates
    const uniqueMock = Array.from(new Map(allMock.map(m => [m.title, m])).values());
    return uniqueMock.filter(m => 
      m.title.toLowerCase().includes(query.toLowerCase()) || 
      m.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    const url = getRequestUrl(`/search/multi?query=${encodedQuery}&include_adult=false`);
    const options = getFetchOptions();
    const response = await fetch(url, options);
    
    if (!response.ok) throw new Error("TMDB Search Error");
    
    const data = await response.json();
    // Filter only items with backdrop/poster, then normalize
    return (data.results || [])
      .filter(item => item.media_type === "movie" || item.media_type === "tv")
      .map(normalizeMovie);
  } catch (error) {
    console.error("TMDB Search API failed", error);
    return [];
  }
};

// Dynamic fetcher for Movie/TV Trailer
export const fetchTrailer = async (id, isTv = false) => {
  if (!isApiConfigured()) {
    // Return standard YouTube trailer placeholder for offline mode
    return "https://www.youtube.com/embed/dQw4w9WgXcQ"; 
  }

  try {
    const type = isTv ? "tv" : "movie";
    const url = getRequestUrl(`/${type}/${id}/videos`);
    const options = getFetchOptions();
    const response = await fetch(url, options);
    
    if (!response.ok) throw new Error("TMDB Videos Error");
    
    const data = await response.json();
    
    // Look for a YouTube trailer or teaser
    const video = (data.results || []).find(
      (vid) => vid.site === "YouTube" && (vid.type === "Trailer" || vid.type === "Teaser")
    ) || (data.results || [])[0];
    
    return video ? `https://www.youtube.com/embed/${video.key}` : null;
  } catch (error) {
    console.error("Failed to fetch trailer from TMDB", error);
    return null;
  }
};
