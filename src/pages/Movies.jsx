import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import MovieRow from "../components/MovieRow";
import { fetchRowData, isApiConfigured } from "../services/tmdb";
import { mockMovies } from "../data/mockData";
import "./Catalog.css";

const MOVIE_GENRES = [
  { id: "all", name: "All Genres" },
  { id: "28", name: "Action" },
  { id: "35", name: "Comedy" },
  { id: "27", name: "Horror" },
  { id: "10749", name: "Romance" },
  { id: "99", name: "Documentaries" }
];

export default function Movies({ onMovieSelect, activeProfile }) {
  const [activeGenre, setActiveGenre] = useState(MOVIE_GENRES[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Layout content states
  const [trending, setTrending] = useState([]);
  const [action, setAction] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [filteredGrid, setFilteredGrid] = useState([]);

  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Initial Content Load
  useEffect(() => {
    const loadDefaultRows = async () => {
      try {
        const trendingData = await fetchRowData("/trending/movie/week");
        const actionData = await fetchRowData("/discover/movie?with_genres=28");
        const topRatedData = await fetchRowData("/movie/top_rated");

        setTrending(trendingData);
        setAction(actionData);
        setTopRated(topRatedData);
      } catch (err) {
        console.error("Failed to load Movie catalog rows", err);
      }
    };

    loadDefaultRows();
  }, [activeProfile?.id]);

  // Handle Genre selection changes
  useEffect(() => {
    if (activeGenre.id === "all") {
      setFilteredGrid([]);
      return;
    }

    const loadGenreGrid = async () => {
      try {
        setLoading(true);
        if (!isApiConfigured()) {
          // Offline mock filter logic
          const allMock = [...mockMovies.trending, ...mockMovies.originals, ...mockMovies.topRated, ...mockMovies.comedy, ...mockMovies.action];
          const filtered = allMock.filter((m) => {
            const targetGenreName = activeGenre.name.toLowerCase();
            return m.genres?.some(g => g.toLowerCase().includes(targetGenreName));
          });
          const uniqueMock = Array.from(new Map(filtered.map(m => [m.id, m])).values());
          setFilteredGrid(uniqueMock);
        } else {
          // Live API discover query
          const results = await fetchRowData(`/discover/movie?with_genres=${activeGenre.id}`);
          setFilteredGrid(results);
        }
      } catch (err) {
        console.error("Failed to load genre Movie grid", err);
      } finally {
        setLoading(false);
      }
    };

    loadGenreGrid();
  }, [activeGenre, activeProfile?.id]);

  return (
    <div className="catalog-page">
      <div className="catalog-header">
        <h1 className="catalog-title">Movies</h1>

        {/* Floating Glassmorphic Dropdown */}
        <div className="genre-dropdown-container" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="genre-dropdown-btn"
          >
            {activeGenre.name} <ChevronDown size={16} />
          </button>

          {dropdownOpen && (
            <div className="genre-dropdown-list">
              {MOVIE_GENRES.map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    setActiveGenre(g);
                    setDropdownOpen(false);
                  }}
                  className={`genre-dropdown-item ${activeGenre.id === g.id ? "active" : ""}`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {activeGenre.id !== "all" ? (
        // Grid View for selected genres
        loading ? (
          <div className="catalog-loading">
            <Loader2 className="catalog-spinner" size={40} />
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredGrid.map((movie) => (
              <div
                key={movie.id}
                className="catalog-card"
                onClick={() => onMovieSelect(movie)}
              >
                <img
                  src={movie.backdrop || movie.poster}
                  alt={movie.title}
                  className="catalog-card-img"
                  loading="lazy"
                />
                <div className="catalog-card-info">
                  <span className="catalog-card-title">{movie.title}</span>
                  <div className="catalog-card-meta">
                    <span className="catalog-card-year">{movie.year}</span>
                    <span className="catalog-card-rating">{movie.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        // Catalog rows display
        <div style={{ marginTop: "20px" }}>
          <MovieRow
            title="Trending Movies"
            movies={trending.length > 0 ? trending : mockMovies.trending}
            onMovieSelect={onMovieSelect}
          />
          <MovieRow
            title="Top Rated Cinema"
            movies={topRated.length > 0 ? topRated : mockMovies.topRated}
            onMovieSelect={onMovieSelect}
          />
          <MovieRow
            title="Action blockbusters"
            movies={action.length > 0 ? action : mockMovies.action}
            onMovieSelect={onMovieSelect}
            isLargeRow={true}
          />
        </div>
      )}
    </div>
  );
}
