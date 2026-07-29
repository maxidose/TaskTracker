export default function NotFoundPage() {
  return (
    <main className="page-shell">
      <div className="auth-grid">
        <section className="hero-panel">
          <div>
            <div className="brand-badge">?</div>
            <p className="eyebrow">Page missing</p>
            <h1 className="hero-title">That page doesn’t exist.</h1>
            <p className="hero-copy">
              It may have moved or the link may be outdated. Head back to your
              workspace and continue from there.
            </p>
          </div>
          <a
            href="/"
            className="btn btn-primary"
            style={{
              display: "inline-flex",
              justifyContent: "center",
              width: "fit-content",
            }}
          >
            Go Home
          </a>
        </section>
      </div>
    </main>
  );
}
