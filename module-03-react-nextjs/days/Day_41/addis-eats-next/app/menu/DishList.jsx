'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';

export default function DishList() {
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const { data, error, isValidating } = useSWR(
    `/api/menu?page=${page}&limit=${pageSize}`,
    fetcher,
    {
      keepPreviousData: true, // Smooth transitions between pages
    }
  );

  return (
    <div className="space-y-6">
      {error && <p className="text-red-500">Error loading menu list.</p>}

      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${isValidating ? 'opacity-60 transition-opacity duration-200' : ''}`}>
        {data?.items?.map((dish) => (
          <div key={dish.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-lg text-gray-800">{dish.name}</h3>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{dish.description}</p>
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <span className="text-lg font-bold text-amber-600">${dish.price.toFixed(2)}</span>
              <button className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg shadow-sm">
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-6 border-t border-gray-200">
        <button
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          disabled={page === 1}
          className="px-4 py-2 border rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-100 transition"
        >
          Previous
        </button>
        <span className="text-sm font-medium text-gray-600">
          Page {page} of {data?.totalPages || 1}
        </span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={data ? page >= data.totalPages : true}
          className="px-4 py-2 border rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-100 transition"
        >
          Next
        </button>
      </div>
    </div>
  );
}