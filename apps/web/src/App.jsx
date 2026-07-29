import { useEffect, useState } from "react";
import AppRouter from "./router/index.jsx";

export default function App() {
  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      {isBooting ? (
        <div className="splash-screen" role="status" aria-live="polite">
          <div className="splash-card">
            <div className="brand-badge splash-brand">✓</div>
            <h1>TaskFlow Studio</h1>
            <p>Preparing your calm workspace…</p>
            <div className="splash-progress" aria-hidden="true">
              <span className="splash-progress__bar" />
            </div>
          </div>
        </div>
      ) : null}
      <AppRouter />
    </>
  );
}
