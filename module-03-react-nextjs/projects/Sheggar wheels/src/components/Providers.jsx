'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useDb } from '@/lib/hooks';
import { getCurrentUser } from '@/lib/auth';

const SessionCtx = createContext({ ready: false, user: null });
const ToastCtx = createContext(() => {});
export const useSession = () => useContext(SessionCtx);
export const useToast = () => useContext(ToastCtx);

export default function Providers({ children }) {
  const { ready, data: user } = useDb(() => getCurrentUser(), [], { serverSnapshot: false });
  const [toasts, setToasts] = useState([]);
  const notify = useCallback((message, type = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <SessionCtx.Provider value={{ ready, user: user || null }}>
      <ToastCtx.Provider value={notify}>
        {children}
        <div className="toast-region" role="status" aria-live="polite">
          {toasts.map((t) => <div key={t.id} className={`toast ${t.type === 'error' ? 'error' : ''}`}>{t.message}</div>)}
        </div>
      </ToastCtx.Provider>
    </SessionCtx.Provider>
  );
}
