import React, { useEffect, useState } from "react";
import { X, Play, Plus, Check, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { fetchTrailer, fetchCredits } from "../services/tmdb";
import "./DetailModal.css";

export default function DetailModal({ movie, onClose, watchlist = [], onToggleWatchlist }) {
  const navigate = useNavigate();
  const [trailerUrl, setTrailerUrl] = useState(null);
  const [loadingTrailer, setLoadingTrailer] = useState(true);
  const [credits, setCredits] = useState({ director: "", cast: [] });

  const isTv = movie?.duration?.includes("Season") || movie?.duration === "TV Series" || String(movie?.id).startsWith("o");
  const inWatchlist = watchlist.some((item) => String(item.id) === String(movie?.id));

  useEffect(() => {
    if (!movie) return;

    // Reset states
    setTrailerUrl(null);
    setLoadingTrailer(true);
    setCredits({ director: movie.director || "", cast: movie.cast || [] });

    // Fetch trailer URL
    const getTrailer = async () => {
      try {
        const url = await fetchTrailer(movie.id, isTv);
        setTrailerUrl(url);
      } catch (err) {
        console.error("Failed to load trailer in modal", err);
      } finally {
        setLoadingTrailer(false);
      }
    };

    // Fetch credits if not fully available
    const getCredits = async () => {
      if (movie.director && movie.cast && movie.cast.length > 0) return;
      try {
        const res = await fetchCredits(movie.id, isTv);
        setCredits(res);
      } catch (err) {
        console.error("Failed to load credits in modal", err);
      }
    };

    getTrailer();
    getCredits();

    // Close on Escape key press
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    // Disable body scroll when modal is open
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [movie, isTv, onClose]);

  if (!movie) return null;

  // Handle overlay click to close
  const handleOverlayClick = (e) => {
    if (e.target.classList.contains("modal-overlay")) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content glass">
        {/* Close Button */}
        <button className="modal-close-btn" onClick={onClose} aria-label="Close Modal">
          <X size={24} />
        </button>

        {/* Media Top Container */}
        <div className="modal-media-container">
          {loadingTrailer ? (
            <div className="modal-media-placeholder">
              <Loader2 className="spinner" size={40} />
              <span>Fetching Cinematic Preview...</span>
            </div>
          ) : trailerUrl ? (
            <div className="modal-video-wrapper">
              <iframe
                title={`${movie.title} Trailer`}
                src={`${trailerUrl}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerUrl.split("/").pop()}&rel=0&modestbranding=1`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          ) : (
            <div
              className="modal-backdrop-img"
              style={{ backgroundImage: `url(${movie.backdrop})` }}
            >
              <div className="modal-media-shadow"></div>
            </div>
          )}
          {/* Subtle Bottom Fade Gradient */}
          <div className="modal-media-fade"></div>
        </div>

        {/* Info Container */}
        <div className="modal-body">
          <div className="modal-details-grid">
            {/* Left Content Column */}
            <div className="modal-info-left">
              <h2 className="modal-movie-title">{movie.title}</h2>
              
              <div className="modal-metadata">
                <span className="match-score">{movie.duration?.includes("Match") ? movie.duration : "98% Match"}</span>
                <span className="metadata-year">{movie.year}</span>
                <span className="metadata-rating-badge">{movie.rating || "PG-13"}</span>
                <span className="metadata-runtime">
                  {movie.duration?.includes("Match") ? "1h 55m" : movie.duration}
                </span>
              </div>

              <p className="modal-synopsis">{movie.description}</p>

              <div className="modal-action-buttons">
                <button className="btn btn-white btn-play-simulation" onClick={() => { onClose(); navigate(`/watch/${movie.id}`); }}>
                  <Play size={20} fill="currentColor" /> Play
                </button>
                <button
                  className={`btn ${inWatchlist ? "btn-secondary in-watchlist" : "btn-primary"}`}
                  onClick={() => onToggleWatchlist(movie)}
                >
                  {inWatchlist ? (
                    <>
                      <Check size={20} /> Watchlisted
                    </>
                  ) : (
                    <>
                      <Plus size={20} /> Add to Watchlist
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Information Metadata Column */}
            <div className="modal-info-right">
              {credits.director && (
                <div className="info-meta-item">
                  <span className="meta-label">Director: </span>
                  <span className="meta-val">{credits.director}</span>
                </div>
              )}

              {credits.cast && credits.cast.length > 0 && (
                <div className="info-meta-item">
                  <span className="meta-label">Cast: </span>
                  <span className="meta-val">{credits.cast.join(", ")}</span>
                </div>
              )}

              {movie.genres && movie.genres.length > 0 && (
                <div className="info-meta-item">
                  <span className="meta-label">Genres: </span>
                  <span className="meta-val">{movie.genres.join(", ")}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
