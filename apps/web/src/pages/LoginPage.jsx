import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api.js";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/signin", { email, password });
      localStorage.setItem("token", response.data.token);
      navigate("/");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to sign in");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="auth-grid">
        <section className="hero-panel">
          <div>
            <div className="brand-badge">✓</div>
            <p className="eyebrow">TaskFlow Studio</p>
            <h1 className="hero-title">Plan your day like a product team.</h1>
            <p className="hero-copy">
              Turn scattered tasks into calm, focused momentum with a
              beautifully organized workspace built for modern work.
            </p>
          </div>
          <div className="hero-illustration">
            <div className="illustration-row">
              <div className="illustration-card">
                <strong>Organized</strong>
                <div style={{ color: "#7dd3fc", marginTop: "4px" }}>
                  Clean task categories
                </div>
              </div>
              <div className="illustration-card">
                <strong>Focused</strong>
                <div style={{ color: "#86efac", marginTop: "4px" }}>
                  Clear priorities
                </div>
              </div>
            </div>
            <div className="illustration-row">
              <div className="illustration-card">
                <strong>Calm</strong>
                <div style={{ color: "#f9a8d4", marginTop: "4px" }}>
                  Less clutter, more clarity
                </div>
              </div>
              <div className="illustration-card">
                <strong>Momentum</strong>
                <div style={{ color: "#fde68a", marginTop: "4px" }}>
                  Stay on track daily
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-card" aria-busy={isSubmitting}>
          {isSubmitting ? (
            <div className="loading-overlay" role="status" aria-live="polite">
              <div className="loading-panel">
                <div className="spinner" />
                <h3>Signing you in</h3>
                <p>Preparing your dashboard…</p>
              </div>
            </div>
          ) : null}
          <p className="eyebrow">Welcome back</p>
          <h2 className="auth-title">Sign in</h2>
          <p className="auth-copy">
            Access your dashboard and pick up where you left off.
          </p>
          <form className="form-stack" onSubmit={handleSubmit}>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
            <button
              className="btn btn-primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner spinner-inline" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
          {message ? <p className="message">{message}</p> : null}
          <p className="auth-link">
            Need an account? <Link to="/register">Create one</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
