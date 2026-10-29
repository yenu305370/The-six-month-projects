'use client';
import dynamic from 'next/dynamic';

// Lazy load Charts components to reduce initial bundle size
// Loading skeleton shown while chart library loads
const MonthlyChartComponent = dynamic(
  () => import('./Charts').then((mod) => ({ default: mod.MonthlyChart })),
  {
    ssr: false,
    loading: () => (
      <div className="chart-box skeleton" aria-busy="true" aria-label="Loading chart..." style={{ minHeight: '300px' }} />
    ),
  }
);

const CategoryChartComponent = dynamic(
  () => import('./Charts').then((mod) => ({ default: mod.CategoryChart })),
  {
    ssr: false,
    loading: () => (
      <div className="chart-box skeleton" aria-busy="true" aria-label="Loading chart..." style={{ minHeight: '300px' }} />
    ),
  }
);

// Export with original names for drop-in replacement
export const MonthlyChart = MonthlyChartComponent;
export const CategoryChart = CategoryChartComponent;

