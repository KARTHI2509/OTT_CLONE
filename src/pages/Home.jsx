import React, { useState, useEffect } from "react";
import Banner from "../components/Banner";
import BrandHubs from "../components/BrandHubs";
import MovieRow from "../components/MovieRow";
import { fetchRowData } from "../services/tmdb";
import { featuredMovie as fallbackFeatured, mockMovies } from "../data/mockData";

export default function Home({ onMovieSelect, activeProfile }) {
  const [originals, setOriginals] = useState([]);
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [action, setAction] = useState([]);
  const [comedy, setComedy] = useState([]);
  const [heroMovie, setHeroMovie] = useState(fallbackFeatured);

  useEffect(() => {
    const loadAllContent = async () => {
      try {
        const originalsData = await fetchRowData("/discover/tv?sort_by=popularity.desc");
        const trendingData = await fetchRowData("/trending/all/week");
        const topRatedData = await fetchRowData("/movie/top_rated");
        const actionData = await fetchRowData("/discover/movie?with_genres=28");
        const comedyData = await fetchRowData("/discover/movie?with_genres=35");

        setOriginals(originalsData);
        setTrending(trendingData);
        setTopRated(topRatedData);
        setAction(actionData);
        setComedy(comedyData);

        // Pick a random movie from trending to display on the hero banner
        if (trendingData.length > 0) {
          const randomIndex = Math.floor(Math.random() * Math.min(trendingData.length, 5));
          setHeroMovie(trendingData[randomIndex]);
        }
      } catch (err) {
        console.error("Failed to load TMDB rows in Home.jsx", err);
      }
    };

    loadAllContent();
  }, [activeProfile?.id]);

  return (
    <>
      <Banner movie={heroMovie} onMovieSelect={onMovieSelect} />
      
      <div style={{ marginTop: "-80px", position: "relative", zIndex: 5, paddingBottom: "40px" }}>
        <BrandHubs />

        <MovieRow
          title="MOVIE WORLD ORIGINALS"
          movies={originals.length > 0 ? originals : mockMovies.originals}
          isLargeRow={true}
          onMovieSelect={onMovieSelect}
        />
        <MovieRow
          title="Trending Now"
          movies={trending.length > 0 ? trending : mockMovies.trending}
          onMovieSelect={onMovieSelect}
        />
        <MovieRow
          title="Top Rated"
          movies={topRated.length > 0 ? topRated : mockMovies.topRated}
          onMovieSelect={onMovieSelect}
        />
        <MovieRow
          title="Action Thrillers"
          movies={action.length > 0 ? action : mockMovies.action}
          onMovieSelect={onMovieSelect}
        />
        <MovieRow
          title="Comedies"
          movies={comedy.length > 0 ? comedy : mockMovies.comedy}
          onMovieSelect={onMovieSelect}
        />
      </div>
    </>
  );
}
