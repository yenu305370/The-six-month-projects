import { Loading } from '@/components/ui';

export default function LoadingPage() {
  return (
    <div className="container page" aria-busy="true" aria-label="Loading page">
      <div className="stack page-loading">
        <div className="skeleton page-loading-heading" />
        <div className="skeleton page-loading-copy" />
        <div className="grid-cards page-loading-cards">
          {[0, 1, 2].map((item) => (
            <div className="card page-loading-card" key={item}>
              <div className="skeleton page-loading-image" />
              <div className="stack">
                <div className="skeleton page-loading-line" />
                <div className="skeleton page-loading-line page-loading-line-short" />
              </div>
            </div>
          ))}
        </div>
        <Loading rows={2} />
      </div>
    </div>
  );
}
