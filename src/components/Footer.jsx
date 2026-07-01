import React from "react";
import "./Footer.css";

export default function Footer() {
  const links = [
    { text: "Audio Description", url: "#" },
    { text: "Help Center", url: "#" },
    { text: "Gift Cards", url: "#" },
    { text: "Media Center", url: "#" },
    { text: "Investor Relations", url: "#" },
    { text: "Jobs", url: "#" },
    { text: "Terms of Use", url: "#" },
    { text: "Privacy", url: "#" },
    { text: "Legal Notices", url: "#" },
    { text: "Cookie Preferences", url: "#" },
    { text: "Corporate Information", url: "#" },
    { text: "Contact Us", url: "#" }
  ];

  return (
    <footer className="footer">
      <div className="footer-socials">
        <a href="#" className="social-icon" aria-label="Facebook">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
        </a>
        <a href="#" className="social-icon" aria-label="Instagram">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
        </a>
        <a href="#" className="social-icon" aria-label="Twitter">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
          </svg>
        </a>
        <a href="#" className="social-icon" aria-label="Youtube">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.56 49.56 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
            <polygon points="9.7 13.6 15.4 10 9.7 6.4 9.7 13.6" />
          </svg>
        </a>
      </div>

      <ul className="footer-links">
        {links.map((link, idx) => (
          <li key={idx}>
            <a href={link.url}>{link.text}</a>
          </li>
        ))}
      </ul>

      <button className="footer-service-btn">Service Code</button>
      
      <p className="footer-copyright">© 1997-2026 Netflix, Inc.</p>
    </footer>
  );
}
