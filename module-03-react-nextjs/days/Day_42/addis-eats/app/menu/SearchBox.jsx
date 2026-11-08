'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';

export default function SearchBox({ initialPage = 1 }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [page, setPage] = useState(initialPage);

  // 300ms debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
      setPage(1); // Reset page on new search
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Null key when empty or conditional parameter handling
  const queryKey = debouncedTerm
    ? `/api/menu?search=${encodeURIComponent(debouncedTerm)}&page=${page}`
    : `/api/menu?page=${page}`;

  const { data, isValidating } = useSWR(queryKey, fetcher, {
    keepPreviousData: true, // Prevents screen flickering between requests
    staleTime: 60000,       // Keep results fresh for 60 seconds
  });

  return (
    <div>
      <input
        type="text"
        placeholder="Search Ethiopian dishes (e.g. Doro Wat, Shiro, Tibs)..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ width: '100%', padding: '10px', fontSize: 16 }}
      />

      {isValidating && <p style={{ fontSize: 12, color: '#666' }}>Fetching dishes...</p>}

      <div style={{ marginTop: 16 }}>
        {data?.items?.map((dish) => (
          <div key={dish.id} style={{ padding: '12px 0', borderBottom: '1px solid #e2e8f0' }}>
            <h4 style={{ margin: 0 }}>{dish.name}</h4>
            <p style={{ margin: '4px 0', color: '#555' }}>{dish.description}</p>
            <span>ETB {dish.price}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </button>
        <span>Page {page}</span>
        <button disabled={!data?.hasMore} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}