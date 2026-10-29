'use client';
import { useEffect } from 'react';

const REFRESH_INTERVAL = 5 * 60 * 1000;

export default function AutoRefresh() {
  useEffect(() => {
    const timer = window.setTimeout(() => window.location.reload(), REFRESH_INTERVAL);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
