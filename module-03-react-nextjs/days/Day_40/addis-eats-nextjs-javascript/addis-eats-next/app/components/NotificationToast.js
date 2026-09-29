"use client";

import { useEffect } from "react";

export default function NotificationToast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3200);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <aside className={`toast-notification toast-${type}`} role="alert" aria-live="polite">
      <div className="toast-icon-box">
        {type === "success" ? (
          <svg viewBox="0 0 20 20" fill="currentColor" className="toast-svg">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" fill="currentColor" className="toast-svg">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>
      <p className="toast-message">{message}</p>
      <button type="button" onClick={onClose} className="toast-close" aria-label="Close alert">
        ✕
      </button>
    </aside>
  );
}