// src/components/ErrorBanner.jsx
// Muestra errores del backend de forma clara al usuario.
// Se auto-cierra después de 6 segundos.

import { useEffect } from "react";
import useGameActions from "../hooks/useGameActions";
import "./ErrorBanner.css";

export default function ErrorBanner() {
  const { error, clearError } = useGameActions();

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(clearError, 6000);
    return () => clearTimeout(timer);
  }, [error, clearError]);

  if (!error) return null;

  return (
    <div className="error-banner" role="alert" aria-live="assertive">
      <span className="error-icon">⚠</span>
      <span className="error-text">{error}</span>
      <button className="error-close" onClick={clearError} aria-label="Dismiss error">
        ✕
      </button>
    </div>
  );
}
