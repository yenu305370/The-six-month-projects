'use client';
import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { CHANGE } from '@/lib/storage';

function StorageQuerySync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ['browser-data'] });
    };
    window.addEventListener(CHANGE, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CHANGE, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [queryClient]);

  return null;
}

export default function QueryProvider({ children }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: false } },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <StorageQuerySync />
      {children}
    </QueryClientProvider>
  );
}
