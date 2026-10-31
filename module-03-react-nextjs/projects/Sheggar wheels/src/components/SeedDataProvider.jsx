'use client';
import { createContext, useContext } from 'react';

const SeedDataContext = createContext(null);

export default function SeedDataProvider({ initialData, children }) {
  return <SeedDataContext.Provider value={initialData}>{children}</SeedDataContext.Provider>;
}

export function useSeedData() {
  return useContext(SeedDataContext);
}
