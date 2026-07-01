import React from "react";
import { Film, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import "./WatchlistPage.css";

export default function WatchlistPage({ watchlist = [], onMovieSelect }) {
  return (
    <div className="watchlist-page">
      <div className="watchlist-header">
        <h1 className="watchlist-title">My List</h1>
        <span className="watchlist-count">{watchlist.length} {watchlist.length === 1 ? "Title" : "Titles"}</span>
      </div>

      {watchlist.length === 0 ? (
        <div className="watchlist-empty">
          <div className="empty-icon-wrapper">
            <Film size={48} className="empty-icon" />
          </div>
          <h2>Your watchlist is empty</h2>
          <p>Explore our library, select a title, and click "Add to Watchlist" to save items here.</p>
          <Link to="/" className="btn btn-primary empty-redirect-btn">
            <ArrowLeft size={18} /> Browse Content
          </Link>
        </div>
      ) : (
        <div className="watchlist-grid">
          {watchlist.map((movie) => {
            return (
              <div
                key={movie.id}
                className="watchlist-card"
                onClick={() => onMovieSelect(movie)}
              >
                <img
                  src={movie.backdrop || movie.poster}
                  alt={movie.title}
                  className="watchlist-card-img"
                  loading="lazy"
                />
                <div className="watchlist-card-info">
                  <span className="watchlist-card-title">{movie.title}</span>
                  <div className="watchlist-card-meta">
                    <span className="watchlist-card-year">{movie.year}</span>
                    <span className="watchlist-card-rating">{movie.rating}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
