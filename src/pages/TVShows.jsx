import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import MovieRow from "../components/MovieRow";
import { fetchRowData, isApiConfigured } from "../services/tmdb";
import { mockMovies } from "../data/mockData";
import "./Catalog.css";

const TV_GENRES = [
  { id: "all", name: "All Genres" },
  { id: "10759", name: "Action & Adventure" },
  { id: "35", name: "Comedy" },
  { id: "18", name: "Drama" },
  { id: "10765", name: "Sci-Fi & Fantasy" },
  { id: "9648", name: "Mystery" }
];

export default function TVShows({ onMovieSelect, activeProfile }) {
  const [activeGenre, setActiveGenre] = useState(TV_GENRES[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Layout content states
  const [originals, setOriginals] = useState([]);
  const [scifi, setScifi] = useState([]);
  const [trending, setTrending] = useState([]);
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
        const originalsData = await fetchRowData("/discover/tv?sort_by=popularity.desc");
        const scifiData = await fetchRowData("/discover/tv?with_genres=10765");
        const trendingData = await fetchRowData("/trending/tv/week");

        setOriginals(originalsData);
        setScifi(scifiData);
        setTrending(trendingData);
      } catch (err) {
        console.error("Failed to load TV show rows", err);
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
            // Match genre string names (like "Comedy", "Sci-Fi", "Action")
            const targetGenreName = activeGenre.name.split(" ")[0].toLowerCase(); // e.g. "comedy" or "sci-fi"
            return m.genres?.some(g => g.toLowerCase().includes(targetGenreName));
          });
          // Remove duplicates
          const uniqueMock = Array.from(new Map(filtered.map(m => [m.id, m])).values());
          setFilteredGrid(uniqueMock);
        } else {
          // Live API discover query
          const results = await fetchRowData(`/discover/tv?with_genres=${activeGenre.id}`);
          setFilteredGrid(results);
        }
      } catch (err) {
        console.error("Failed to load genre TV grid", err);
      } finally {
        setLoading(false);
      }
    };

    loadGenreGrid();
  }, [activeGenre, activeProfile?.id]);

  return (
    <div className="catalog-page">
      <div className="catalog-header">
        <h1 className="catalog-title">TV Shows</h1>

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
              {TV_GENRES.map((g) => (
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
            title="Popular TV Shows"
            movies={trending.length > 0 ? trending : mockMovies.originals}
            onMovieSelect={onMovieSelect}
          />
          <MovieRow
            title="Sci-Fi & Fantasy Series"
            movies={scifi.length > 0 ? scifi : mockMovies.trending}
            onMovieSelect={onMovieSelect}
          />
          <MovieRow
            title="Classic Originals"
            movies={originals.length > 0 ? originals : mockMovies.originals}
            onMovieSelect={onMovieSelect}
            isLargeRow={true}
          />
        </div>
      )}
    </div>
  );
}
