import React from "react";
import { Play, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Banner.css";

export default function Banner({ movie, onMovieSelect }) {
  const navigate = useNavigate();
  if (!movie) return null;

  // Truncate long descriptions
  const truncate = (str, n) => {
    return str?.length > n ? str.substr(0, n - 1) + "..." : str;
  };

  return (
    <header
      className="banner"
      style={{
        backgroundImage: `url("${movie.backdrop}")`,
      }}
    >
      <div className="banner-overlay-top"></div>
      
      <div className="banner-content">
        <h1 className="banner-title">{movie.title}</h1>
        
        <div className="banner-meta">
          <span className="banner-year">{movie.year}</span>
          <span className="rating-badge">{movie.rating}</span>
          <span>{movie.duration}</span>
        </div>

        <p className="banner-desc">{truncate(movie.description, 150)}</p>

        <div className="banner-buttons">
          <button className="btn btn-white banner-btn-play" onClick={() => navigate(`/watch/${movie.id}`)}>
            <Play size={20} fill="currentColor" /> Play
          </button>
          <button className="btn btn-secondary banner-btn-info" onClick={() => onMovieSelect && onMovieSelect(movie)}>
            <Info size={20} /> More Info
          </button>
        </div>
      </div>

      <div className="banner-overlay-bottom"></div>
    </header>
  );
}
