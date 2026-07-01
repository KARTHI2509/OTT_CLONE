import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MovieRow from "./components/MovieRow";
import DetailModal from "./components/DetailModal";
import Home from "./pages/Home";
import Login from "./pages/Login";
import WatchlistPage from "./pages/WatchlistPage";
import Watch from "./pages/Watch";
import TVShows from "./pages/TVShows";
import Movies from "./pages/Movies";
import Popular from "./pages/Popular";
import Profiles from "./pages/Profiles";
import { searchMovies } from "./services/tmdb";
import "./App.css";

// Route protection guard component that validates user login and active profile select
function ProtectedRoute({ user, activeProfile, requireProfile = true, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (requireProfile && !activeProfile) {
    return <Navigate to="/profiles" replace />;
  }
  return children;
}

// Inner application shell containing layout, navbar, search and overlays
function Layout({
  user,
  onSignOut,
  onSearch,
  searchQuery,
  searchResults,
  selectedMovie,
  setSelectedMovie,
  watchlist,
  handleToggleWatchlist,
  profiles,
  activeProfile,
  onSwitchProfile
}) {
  return (
    <div className="app" style={{ backgroundColor: "var(--bg-black)", minHeight: "100vh" }}>
      <Navbar
        onSearch={onSearch}
        onSignOut={onSignOut}
        user={user}
        profiles={profiles}
        activeProfile={activeProfile}
        onSwitchProfile={onSwitchProfile}
      />
      
      {searchQuery ? (
        // Search Grid Mode
        <div style={{ paddingTop: "100px", paddingBottom: "40px" }}>
          {searchResults.length > 0 ? (
            <MovieRow title={`Search Results for "${searchQuery}"`} movies={searchResults} onMovieSelect={setSelectedMovie} />
          ) : (
            <div style={{ padding: "0 4%", color: "var(--text-muted)", fontSize: "1.2rem", marginTop: "40px" }}>
              No matches found for "{searchQuery}". Try looking for another title.
            </div>
          )}
        </div>
      ) : (
        // Standard views via client-side routing
        <Routes>
          <Route path="/" element={<Home onMovieSelect={setSelectedMovie} activeProfile={activeProfile} />} />
          <Route path="/tv-shows" element={<TVShows onMovieSelect={setSelectedMovie} activeProfile={activeProfile} />} />
          <Route path="/movies" element={<Movies onMovieSelect={setSelectedMovie} activeProfile={activeProfile} />} />
          <Route path="/popular" element={<Popular onMovieSelect={setSelectedMovie} activeProfile={activeProfile} />} />
          <Route path="/watchlist" element={<WatchlistPage watchlist={watchlist} onMovieSelect={setSelectedMovie} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}

      <Footer />

      {selectedMovie && (
        <DetailModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          watchlist={watchlist}
          onToggleWatchlist={handleToggleWatchlist}
        />
      )}
    </div>
  );
}

const DEFAULT_PROFILES = [
  { id: "p1", name: "Dad", avatar: "#00f2fe" },
  { id: "p2", name: "Kids", avatar: "#8a2be2" },
  { id: "p3", name: "Guest", avatar: "#ff007f" }
];

export default function App() {
  // Search query states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // Detail Modal State
  const [selectedMovie, setSelectedMovie] = useState(null);

  // User Auth State
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  // Profiles States
  const [profiles, setProfiles] = useState(() => {
    try {
      const stored = localStorage.getItem("profiles");
      return stored ? JSON.parse(stored) : DEFAULT_PROFILES;
    } catch {
      return DEFAULT_PROFILES;
    }
  });

  const [activeProfile, setActiveProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("activeProfile") || "null");
    } catch {
      return null;
    }
  });

  // Profile-specific Watchlist State (dictionary keyed by profile ID)
  const [profileWatchlists, setProfileWatchlists] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("profileWatchlists") || "{}");
    } catch {
      return {};
    }
  });

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem("user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("profiles", JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem("activeProfile", JSON.stringify(activeProfile));
  }, [activeProfile]);

  useEffect(() => {
    localStorage.setItem("profileWatchlists", JSON.stringify(profileWatchlists));
  }, [profileWatchlists]);

  // Handle live search queries
  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    try {
      const results = await searchMovies(query);
      setSearchResults(results);
    } catch (err) {
      console.error("Search failed in App.jsx", err);
    }
  };

  const handleSignIn = (userData) => {
    setUser(userData);
  };

  const handleSignOut = () => {
    setUser(null);
    setActiveProfile(null);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleSelectProfile = (profile) => {
    setActiveProfile(profile);
  };

  const handleCreateProfile = (newProfile) => {
    setProfiles((prev) => [...prev, newProfile]);
  };

  // Resolve current profile's watchlist list
  const watchlist = activeProfile ? (profileWatchlists[activeProfile.id] || []) : [];

  const handleToggleWatchlist = (movie) => {
    if (!activeProfile) return;
    setProfileWatchlists((prev) => {
      const currentList = prev[activeProfile.id] || [];
      const exists = currentList.some((item) => String(item.id) === String(movie.id));
      let updatedList;
      if (exists) {
        updatedList = currentList.filter((item) => String(item.id) !== String(movie.id));
      } else {
        updatedList = [...currentList, movie];
      }
      return {
        ...prev,
        [activeProfile.id]: updatedList
      };
    });
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Render Login route directly without layout wrappers */}
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <Login onSignIn={handleSignIn} />}
        />
        
        {/* Profiles Selector Page */}
        <Route
          path="/profiles"
          element={
            <ProtectedRoute user={user} activeProfile={activeProfile} requireProfile={false}>
              <Profiles
                profiles={profiles}
                onSelectProfile={handleSelectProfile}
                onCreateProfile={handleCreateProfile}
              />
            </ProtectedRoute>
          }
        />

        {/* Dedicated watch route without Navbar and Footer */}
        <Route
          path="/watch/:id"
          element={
            <ProtectedRoute user={user} activeProfile={activeProfile} requireProfile={true}>
              <Watch />
            </ProtectedRoute>
          }
        />

        {/* Secure all other routes under ProtectedRoute and Layout */}
        <Route
          path="/*"
          element={
            <ProtectedRoute user={user} activeProfile={activeProfile} requireProfile={true}>
              <Layout
                user={user}
                onSignOut={handleSignOut}
                onSearch={handleSearch}
                searchQuery={searchQuery}
                searchResults={searchResults}
                selectedMovie={selectedMovie}
                setSelectedMovie={setSelectedMovie}
                watchlist={watchlist}
                handleToggleWatchlist={handleToggleWatchlist}
                profiles={profiles}
                activeProfile={activeProfile}
                onSwitchProfile={handleSelectProfile}
              />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
