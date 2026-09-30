'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';

export default function SearchBox() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');

  // 300ms debounce handler
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Conditional SWR key: null when empty avoids triggering requests
  const swrKey = debouncedTerm
    ? `/api/menu/search?q=${encodeURIComponent(debouncedTerm)}`
    : null;

  const { data: results, isValidating } = useSWR(swrKey, fetcher, {
    keepPreviousData: true, // Retains existing results between keystrokes to prevent flashing
  });

  return (
    <div className="w-full max-w-lg mx-auto space-y-3">
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search dishes (e.g., Tibs, Shiro)..."
          className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none transition shadow-sm text-sm"
        />
        {isValidating && (
          <span className="absolute right-3.5 top-3 text-xs text-amber-600 font-medium animate-pulse">
            Searching...
          </span>
        )}
      </div>

      {debouncedTerm && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
          {results && results.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {results.map((dish) => (
                <li key={dish.id} className="p-3 hover:bg-gray-50 flex justify-between items-center transition">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{dish.name}</p>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{dish.category}</span>
                  </div>
                  <span className="font-mono font-bold text-amber-600 text-sm">${dish.price.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          ) : (
            !isValidating && (
              <p className="p-4 text-center text-sm text-gray-500">
                No menu items found for "{debouncedTerm}"
              </p>
            )
          )}
        </div>
      )}
    </div>
  );
}