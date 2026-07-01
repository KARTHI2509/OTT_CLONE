import React, { useState } from "react";
import { Plus, Check, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Profiles.css";

const AVATAR_COLORS = [
  { id: "blue", hex: "#00f2fe", name: "Cyber Cyan" },
  { id: "purple", hex: "#8a2be2", name: "Neon Purple" },
  { id: "pink", hex: "#ff007f", name: "Laser Pink" },
  { id: "yellow", hex: "#ffd700", name: "Solar Gold" },
  { id: "green", hex: "#39ff14", name: "Radioactive Green" }
];

export default function Profiles({ profiles = [], onSelectProfile, onCreateProfile }) {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_COLORS[0]);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Profile name cannot be empty.");
      return;
    }

    if (name.length > 10) {
      setError("Name must be 10 characters or less.");
      return;
    }

    // Call dynamic profile creation handler
    onCreateProfile({
      id: "p_" + Date.now(),
      name: name.trim(),
      avatar: selectedAvatar.hex
    });

    // Reset creator form
    setName("");
    setSelectedAvatar(AVATAR_COLORS[0]);
    setIsCreating(false);
  };

  if (isCreating) {
    return (
      <div className="profiles-page">
        <div className="creator-card glass">
          <button onClick={() => setIsCreating(false)} className="creator-back-btn">
            <ArrowLeft size={20} /> Back
          </button>

          <h2>Add Profile</h2>
          <p>Add a profile for another person watching Movie World.</p>

          {error && <div className="creator-error-msg">{error}</div>}

          <form onSubmit={handleSubmit} className="creator-form">
            <div className="form-group">
              <label htmlFor="profile-name">Profile Name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                maxLength={10}
                required
              />
            </div>

            <div className="avatar-selection-section">
              <label>Select Avatar Color</label>
              <div className="avatar-color-grid">
                {AVATAR_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelectedAvatar(color)}
                    className={`avatar-color-circle ${selectedAvatar.id === color.id ? "selected" : ""}`}
                    style={{ backgroundColor: color.hex }}
                    aria-label={`Select ${color.name}`}
                  >
                    {selectedAvatar.id === color.id && <Check size={18} color="#000" />}
                  </button>
                ))}
              </div>
              <span className="selected-avatar-label">{selectedAvatar.name}</span>
            </div>

            <div className="creator-actions">
              <button type="submit" className="btn btn-primary creator-submit-btn">
                Save Profile
              </button>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="btn btn-secondary creator-cancel-btn"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="profiles-page">
      <div className="profiles-title-container">
        <h1>Who's watching?</h1>
      </div>

      <div className="profiles-grid">
        {profiles.map((profile) => (
          <div
            key={profile.id}
            onClick={() => {
              onSelectProfile(profile);
              navigate("/");
            }}
            className="profile-item"
          >
            <div className="profile-avatar-box" style={{ borderColor: profile.avatar }}>
              <div
                className="profile-avatar-fill"
                style={{
                  background: `radial-gradient(circle, ${profile.avatar} 0%, rgba(8,9,12,0.85) 100%)`
                }}
              >
                {profile.name.charAt(0).toUpperCase()}
              </div>
            </div>
            <span className="profile-name">{profile.name}</span>
          </div>
        ))}

        {/* Add profile trigger card */}
        {profiles.length < 5 && (
          <div onClick={() => setIsCreating(true)} className="profile-item add-profile-btn">
            <div className="profile-avatar-box add-avatar-box">
              <Plus size={36} className="add-icon" />
            </div>
            <span className="profile-name">Add Profile</span>
          </div>
        )}
      </div>
    </div>
  );
}
