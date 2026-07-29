import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api.js";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post("/auth/signup", {
        fullName,
        email,
        password,
      });
      localStorage.setItem("token", response.data.token);
      navigate("/");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to create an account",
      );
    }
  };

  return (
    <main className="page-shell">
      <div className="auth-grid">
        <section className="hero-panel">
          <div>
            <div className="brand-badge">✦</div>
            <p className="eyebrow">TaskFlow Studio</p>
            <h1 className="hero-title">A calmer way to organize work.</h1>
            <p className="hero-copy">
              Create a personal workspace, assign priorities, and keep your
              tasks moving with clarity and style.
            </p>
          </div>
          <div className="hero-illustration">
            <div className="illustration-row">
              <div className="illustration-card">
                <strong>Setup</strong>
                <div style={{ color: "#7dd3fc", marginTop: "4px" }}>
                  Personal dashboard
                </div>
              </div>
              <div className="illustration-card">
                <strong>Focus</strong>
                <div style={{ color: "#86efac", marginTop: "4px" }}>
                  Daily rhythm
                </div>
              </div>
            </div>
            <div className="illustration-row">
              <div className="illustration-card">
                <strong>Tracking</strong>
                <div style={{ color: "#f9a8d4", marginTop: "4px" }}>
                  Categories & deadlines
                </div>
              </div>
              <div className="illustration-card">
                <strong>Momentum</strong>
                <div style={{ color: "#fde68a", marginTop: "4px" }}>
                  Stay on top of work
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-card">
          <p className="eyebrow">New here</p>
          <h2 className="auth-title">Create account</h2>
          <p className="auth-copy">
            Start your own streamlined task workspace in seconds.
          </p>
          <form className="form-stack" onSubmit={handleSubmit}>
            <input
              className="input"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full name"
              required
            />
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
            <button className="btn btn-primary" type="submit">
              Create Account
            </button>
          </form>
          {message ? <p className="message">{message}</p> : null}
          <p className="auth-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
