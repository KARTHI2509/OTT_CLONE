import React from "react";
import { Swords, Rocket, Award, Sparkles, Film } from "lucide-react";
import "./BrandHubs.css";

export default function BrandHubs() {
  const hubs = [
    { name: "Action", icon: Swords, color: "#ff2a5f" },
    { name: "Sci-Fi", icon: Rocket, color: "#00f2fe" },
    { name: "Classics", icon: Award, color: "#ffb606" },
    { name: "Originals", icon: Sparkles, color: "#8a2be2" },
    { name: "Docs", icon: Film, color: "#39ff14" }
  ];

  return (
    <div className="brand-hubs-container">
      <div className="brand-hubs-grid">
        {hubs.map((hub, idx) => {
          const Icon = hub.icon;
          return (
            <div key={idx} className="hub-card">
              <Icon className="hub-icon" size={26} />
              <span className="hub-name">{hub.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
