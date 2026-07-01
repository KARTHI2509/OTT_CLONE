import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, Loader2 } from "lucide-react";
import { fetchTrailer, isApiConfigured } from "../services/tmdb";
import { mockMovies } from "../data/mockData";
import "./Watch.css";

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trailerUrl, setTrailerUrl] = useState(null);
  const [title, setTitle] = useState("Cinematic Selection");
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!id) return;

    const loadWatchData = async () => {
      try {
        setLoading(true);
        const isTv = id.startsWith("o") || id.startsWith("t") && id === "t1" || id === "t5"; // TV show checks
        const url = await fetchTrailer(id, isTv);
        setTrailerUrl(url);

        // Find details in mock data
        const allMock = [
          ...mockMovies.trending,
          ...mockMovies.originals,
          ...mockMovies.topRated,
          ...mockMovies.action,
          ...mockMovies.comedy
        ];
        const match = allMock.find((m) => String(m.id) === String(id));
        if (match) {
          setTitle(match.title);
        } else if (isApiConfigured()) {
          // Fetch from live TMDB
          const type = isTv ? "tv" : "movie";
          const apiKey = import.meta.env.VITE_TMDB_API_KEY?.trim();
          const separator = `?api_key=${apiKey}`;
          const isBearer = apiKey && apiKey.length > 50;
          const detailsUrl = isBearer
            ? `https://api.themoviedb.org/3/${type}/${id}`
            : `https://api.themoviedb.org/3/${type}/${id}${separator}`;
          const options = isBearer ? { headers: { Authorization: `Bearer ${apiKey}`, accept: "application/json" } } : {};

          const res = await fetch(detailsUrl, options);
          if (res.ok) {
            const data = await res.json();
            setTitle(data.title || data.name || "Cinematic Selection");
          }
        }
      } catch (err) {
        console.error("Failed to load video in watch view", err);
      } finally {
        setLoading(false);
      }
    };

    loadWatchData();
  }, [id]);

  // Simulate progress bar scrubbing
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return prev + 0.15;
        });
      }, 250);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Handle Play/Pause
  const togglePlay = () => {
    const iframe = document.querySelector("iframe");
    if (iframe) {
      const command = isPlaying ? "pauseVideo" : "playVideo";
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: command, args: [] }),
        "*"
      );
      setIsPlaying(!isPlaying);
    }
  };

  // Handle Mute/Unmute
  const toggleMute = () => {
    const iframe = document.querySelector("iframe");
    if (iframe) {
      const command = isMuted ? "unMute" : "mute";
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: command, args: [] }),
        "*"
      );
      setIsMuted(!isMuted);
    }
  };

  // Toggle Screen modes
  const handleFullScreen = () => {
    const container = document.querySelector(".watch-container");
    if (container) {
      if (!document.fullscreenElement) {
        container.requestFullscreen().catch((err) => {
          console.error("Fullscreen error", err);
        });
      } else {
        document.exitFullscreen();
      }
    }
  };

  // Keyboard Binds
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      } else if (e.key === "Escape") {
        e.preventDefault();
        navigate(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, isMuted]);

  if (loading) {
    return (
      <div className="watch-loading-screen">
        <Loader2 className="watch-spinner" size={48} />
        <h2>Streaming connection loading...</h2>
      </div>
    );
  }

  return (
    <div className="watch-container">
      {/* Top Navigation HUD overlay */}
      <div className="watch-top-hud">
        <button onClick={() => navigate(-1)} className="watch-back-btn" aria-label="Go Back">
          <ArrowLeft size={24} />
        </button>
        <span className="watch-movie-title">{title}</span>
      </div>

      {/* Cinematic Preview Player Frame */}
      {trailerUrl ? (
        <div className="watch-iframe-wrapper">
          <iframe
            title={title}
            src={`${trailerUrl}?autoplay=1&mute=1&controls=0&enablejsapi=1&loop=1&playlist=${trailerUrl.split("/").pop()}&rel=0&modestbranding=1`}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      ) : (
        <div className="watch-no-video">
          <h2>No Cinematic Trailer Available</h2>
          <p>We are currently unable to establish a live stream source for this title.</p>
        </div>
      )}

      {/* Bottom Custom Playback HUD overlay */}
      <div className="watch-bottom-hud">
        {/* Scrubber track */}
        <div className="scrubber-container">
          <div className="scrubber-bar" style={{ width: `${progress}%` }}></div>
          <div className="scrubber-handle" style={{ left: `${progress}%` }}></div>
        </div>

        <div className="watch-controls">
          <div className="controls-left">
            <button onClick={togglePlay} className="control-btn" aria-label={isPlaying ? "Pause" : "Play"}>
              {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
            </button>
            <button onClick={() => setProgress(0)} className="control-btn" aria-label="Restart">
              <RotateCcw size={20} />
            </button>
            <button onClick={toggleMute} className="control-btn" aria-label={isMuted ? "Unmute" : "Mute"}>
              {isMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
            </button>
          </div>

          <div className="controls-right">
            <button onClick={handleFullScreen} className="control-btn" aria-label="Fullscreen">
              <Maximize size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
