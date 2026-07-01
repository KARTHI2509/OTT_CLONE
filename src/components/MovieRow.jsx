import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fetchCredits } from "../services/tmdb";
import "./MovieRow.css";

export default function MovieRow({ title, movies = [], isLargeRow = false, onMovieSelect }) {
  const rowRef = useRef(null);
  const [creditsCache, setCreditsCache] = useState({});

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo =
        direction === "left"
          ? scrollLeft - clientWidth * 0.75
          : scrollLeft + clientWidth * 0.75;
      
      rowRef.current.scrollTo({
        left: scrollTo,
        behavior: "smooth"
      });
    }
  };

  const handleCardHover = async (movieId) => {
    // If already in cache, skip API fetch
    if (creditsCache[movieId]) return;

    try {
      const credits = await fetchCredits(movieId, isLargeRow);
      setCreditsCache((prev) => ({
        ...prev,
        [movieId]: credits,
      }));
    } catch (err) {
      console.warn("Failed to dynamically fetch card credits", err);
    }
  };

  if (!movies.length) return null;

  return (
    <div className="movie-row">
      <h2 className="movie-row-title">{title}</h2>
      
      <div className="row-container-wrapper">
        <button
          className="row-arrow left"
          onClick={() => handleScroll("left")}
          aria-label="Scroll Left"
        >
          <ChevronLeft size={30} />
        </button>

        <div className="row-posters no-scrollbar" ref={rowRef}>
          {movies.map((movie) => {
            // Merge static mock fields with loaded TMDB fields
            const director = movie.director || creditsCache[movie.id]?.director || "Loading...";
            const cast = (movie.cast && movie.cast.length > 0) 
              ? movie.cast 
              : (creditsCache[movie.id]?.cast || []);

            return (
              <div
                key={movie.id}
                className={`movie-card ${isLargeRow ? "large" : ""}`}
                onMouseEnter={() => handleCardHover(movie.id)}
                onClick={() => onMovieSelect && onMovieSelect(movie)}
                style={{ cursor: "pointer" }}
              >
                <img
                  src={isLargeRow ? movie.poster : movie.backdrop}
                  alt={movie.title}
                  className="movie-card-img"
                  loading="lazy"
                />
                <div className="movie-card-info">
                  <span className="card-title">{movie.title}</span>
                  <div className="card-metadata">
                    <span className="card-year">{movie.year}</span>
                    <span className="card-rating">{movie.rating}</span>
                    <span>{movie.duration}</span>
                  </div>
                  
                  {/* Prime Video style X-Ray Info Display */}
                  <div className="card-xray">
                    <div className="xray-director">
                      <span className="xray-label">Dir:</span> {director}
                    </div>
                    <div className="xray-cast">
                      <span className="xray-label">Cast:</span> {cast.length > 0 ? cast.slice(0, 2).join(", ") : "Loading..."}
                    </div>
                  </div>

                  <div className="card-genres">
                    {movie.genres && movie.genres.slice(0, 2).map((g, idx) => (
                      <span key={idx}>
                        {g}
                        {idx < Math.min(movie.genres.length, 2) - 1 && " • "}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          className="row-arrow right"
          onClick={() => handleScroll("right")}
          aria-label="Scroll Right"
        >
          <ChevronRight size={30} />
        </button>
      </div>
    </div>
  );
}
