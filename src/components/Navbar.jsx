import React, { useState, useEffect } from "react";
import { Search, Bell, ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar({ onSearch, onSignOut, user, profiles = [], activeProfile, onSwitchProfile }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchVal, setSearchVal] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchVal(val);
    if (onSearch) {
      onSearch(val);
    }
  };

  return (
    <nav className={`navbar ${isScrolled ? "scrolled" : ""}`}>
      <div className="nav-left">
        <Link to="/" className="logo">
          MOVIE<span>WORLD</span>
        </Link>
        <ul className="nav-links">
          <li>
            <Link to="/" className={location.pathname === "/" ? "active" : ""}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/tv-shows" className={location.pathname === "/tv-shows" ? "active" : ""}>
              TV Shows
            </Link>
          </li>
          <li>
            <Link to="/movies" className={location.pathname === "/movies" ? "active" : ""}>
              Movies
            </Link>
          </li>
          <li>
            <Link to="/popular" className={location.pathname === "/popular" ? "active" : ""}>
              New & Popular
            </Link>
          </li>
          <li>
            <Link to="/watchlist" className={location.pathname === "/watchlist" ? "active" : ""}>
              My List
            </Link>
          </li>
        </ul>
      </div>

      <div className="nav-right">
        {/* Only display search bar if not on login page or search is passed */}
        {onSearch && (
          <div className="search-box">
            <Search size={18} className="nav-icon-btn" />
            <input
              type="text"
              placeholder="Titles, people, genres..."
              value={searchVal}
              onChange={handleSearchChange}
            />
          </div>
        )}

        <button className="nav-icon-btn">
          <Bell size={20} />
        </button>

        <div className="profile-container">
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div
              className="profile-avatar"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "800",
                fontSize: "0.95rem",
                color: "#fff",
                background: activeProfile ? `radial-gradient(circle, ${activeProfile.avatar} 0%, rgba(8,9,12,0.9) 100%)` : "var(--primary-accent)",
                border: activeProfile ? `1.5px solid ${activeProfile.avatar}` : "1.5px solid rgba(255,255,255,0.15)"
              }}
            >
              {activeProfile ? activeProfile.name.charAt(0).toUpperCase() : user?.name?.charAt(0)?.toUpperCase() || "M"}
            </div>
            <ChevronDown size={14} style={{ transition: "transform 0.2s" }} />
          </div>

          <div className="profile-dropdown">
            <div className="dropdown-item" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", fontWeight: "600", paddingBottom: "10px" }}>
              Hi, {activeProfile?.name || user?.name || "Member"}
            </div>
            
            {/* Switch Profiles options */}
            {profiles.filter(p => p.id !== activeProfile?.id).map(p => (
              <button
                key={p.id}
                onClick={() => {
                  onSwitchProfile && onSwitchProfile(p);
                  navigate("/");
                }}
                className="dropdown-item"
                style={{
                  background: "none",
                  border: "none",
                  width: "100%",
                  textAlign: "left",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontFamily: "inherit",
                  color: "inherit"
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: "14px",
                    height: "14px",
                    borderRadius: "4px",
                    backgroundColor: p.avatar,
                    boxShadow: "0 0 5px rgba(0,0,0,0.3)"
                  }}
                ></span>
                Switch to {p.name}
              </button>
            ))}

            <Link to="/profiles" className="dropdown-item">Manage Profiles</Link>
            <Link to="/account" className="dropdown-item">Account Settings</Link>
            <Link to="/help" className="dropdown-item">Help Center</Link>
            <div className="dropdown-divider"></div>
            <button
              onClick={onSignOut}
              className="dropdown-item"
              style={{
                background: "none",
                border: "none",
                width: "100%",
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: "inherit",
                color: "inherit"
              }}
            >
              Sign Out of Movie World
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
