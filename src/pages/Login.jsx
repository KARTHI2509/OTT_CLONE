import React, { useState } from "react";
import "./Login.css";

export default function Login({ onSignIn }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    if (isSignUp && !name.trim()) {
      setError("Please enter your name.");
      return;
    }

    // Call state authentication handler
    const displayName = isSignUp ? name : email.split("@")[0];
    onSignIn({ email, name: displayName });
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-bg-overlay"></div>
      </div>

      {/* Brand logo in corner */}
      <div className="login-header-logo">
        MOVIE<span>WORLD</span>
      </div>

      <div className="login-card glass">
        <h2>{isSignUp ? "Create Account" : "Sign In"}</h2>
        
        {error && <div className="login-error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          {isSignUp && (
            <div className="form-group">
              <label htmlFor="name-input">Your Name</label>
              <input
                id="name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email-input">Email Address</label>
            <input
              id="email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password-input">Password</label>
            <input
              id="password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary login-submit-btn">
            {isSignUp ? "Get Started" : "Sign In"}
          </button>
        </form>

        <div className="login-switch-mode">
          <span>{isSignUp ? "Already have an account?" : "New to Movie World?"}</span>
          <button onClick={() => { setIsSignUp(!isSignUp); setError(""); }} className="login-switch-btn">
            {isSignUp ? "Sign In Now" : "Sign Up Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
