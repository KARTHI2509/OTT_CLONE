import React, { useState, useEffect } from "react";
import MovieRow from "../components/MovieRow";
import { fetchRowData } from "../services/tmdb";
import { mockMovies } from "../data/mockData";
import "./Catalog.css";

export default function Popular({ onMovieSelect, activeProfile }) {
  // Catalog content states
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [trendingTv, setTrendingTv] = useState([]);
  const [topRated, setTopRated] = useState([]);

  // Load all lists
  useEffect(() => {
    const loadDefaultRows = async () => {
      try {
        const movieData = await fetchRowData("/trending/movie/week");
        const tvData = await fetchRowData("/trending/tv/week");
        const topRatedData = await fetchRowData("/movie/top_rated");

        setTrendingMovies(movieData);
        setTrendingTv(tvData);
        setTopRated(topRatedData);
      } catch (err) {
        console.error("Failed to load Popular catalog rows", err);
      }
    };

    loadDefaultRows();
  }, [activeProfile?.id]);

  return (
    <div className="catalog-page">
      <div className="catalog-header">
        <h1 className="catalog-title">New & Popular</h1>
      </div>

      <div style={{ marginTop: "20px" }}>
        <MovieRow
          title="Trending Movies This Week"
          movies={trendingMovies.length > 0 ? trendingMovies : mockMovies.trending}
          onMovieSelect={onMovieSelect}
          isLargeRow={true}
        />
        <MovieRow
          title="Trending TV Series This Week"
          movies={trendingTv.length > 0 ? trendingTv : mockMovies.originals}
          onMovieSelect={onMovieSelect}
        />
        <MovieRow
          title="Acclaimed Masterpieces"
          movies={topRated.length > 0 ? topRated : mockMovies.topRated}
          onMovieSelect={onMovieSelect}
        />
      </div>
    </div>
  );
}
