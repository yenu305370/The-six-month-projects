'use client';
import Link from 'next/link';
import { statusLabel } from '@/lib/format';

const TONE = { requested: 'amber', confirmed: 'blue', in_progress: 'blue', completed: 'green', reviewed: 'green', declined: 'red', cancelled: 'grey', disputed: 'red', resolved: 'grey',
  approved: 'green', pending: 'amber', rejected: 'red', inactive: 'grey', draft: 'grey', active: 'green', suspended: 'red', open: 'amber', held: 'amber', paid: 'green', refunded: 'grey', unpaid: 'grey' };
export const StatusBadge = ({ status }) => <span className={`badge b-${TONE[status] || 'grey'}`}>{statusLabel(status)}</span>;

export function PageHeader({ title, sub, actions }) {
  return (<div className="row between" style={{ marginBottom: '1.5rem', alignItems: 'flex-end' }}><div><h1 style={{ fontSize: 'clamp(1.7rem,4vw,2.4rem)', marginBottom: '.25rem' }}>{title}</h1>{sub && <p className="muted" style={{ margin: 0 }}>{sub}</p>}</div>{actions && <div className="row">{actions}</div>}</div>);
}
export function EmptyState({ title, children, action }) {
  return <div className="empty"><h3>{title}</h3>{children && <p className="muted">{children}</p>}{action}</div>;
}
export const Stat = ({ label, value, hint }) => <div className="stat"><div className="v">{value}</div><div className="l">{label}</div>{hint && <div className="hint">{hint}</div>}</div>;
export const Loading = ({ rows = 3 }) => <div className="stack" aria-busy="true" aria-label="Loading"><div className="skeleton" />{rows > 1 && <div className="skeleton" />}{rows > 2 && <div className="skeleton" />}</div>;
export const LoadingCards = ({ count = 3 }) => (
  <div className="grid-cards card-loading-grid" aria-busy="true" aria-label="Loading cars">
    {Array.from({ length: count }, (_, index) => (
      <div className="card car-card-loading" key={index}>
        <div className="skeleton car-card-image-skeleton" />
        <div className="car-card-loading-body">
          <div className="skeleton car-card-line car-card-line-title" />
          <div className="skeleton car-card-line car-card-line-meta" />
          <div className="skeleton car-card-line car-card-line-tags" />
          <div className="skeleton car-card-line car-card-line-price" />
        </div>
      </div>
    ))}
  </div>
);
export const Alert = ({ type = 'info', children }) => <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>{children}</div>;

export function Field({ id, label, error, hint, children }) {
  return (<div className="field"><label htmlFor={id}>{label}</label>{children}{hint && !error && <span className="hint">{hint}</span>}{error && <span className="err" id={`${id}-err`}>{error}</span>}</div>);
}

export function Pagination({ page, pages, hrefFor, onPage }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1);
  const item = (n, label, disabled, current) => hrefFor
    ? <Link key={label + n} href={hrefFor(n)} aria-current={current ? 'page' : undefined} aria-disabled={disabled || undefined} aria-label={current ? `Page ${n}, current page` : typeof label === 'number' ? `Page ${n}` : label}>{label}</Link>
    : <button key={label + n} type="button" onClick={() => onPage(n)} disabled={disabled} aria-current={current ? 'page' : undefined} aria-label={typeof label === 'number' ? `Page ${n}` : label}>{label}</button>;
  return (<nav className="pager" aria-label="Pagination">{item(page - 1, 'Prev', page <= 1)}{nums.map((n) => item(n, n, false, n === page))}{item(page + 1, 'Next', page >= pages)}</nav>);
}

export function Table({ caption, columns, rows, empty, rowKey = 'id' }) {
  if (!rows.length) return empty || null;
  return (
    <div className="table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead><tr>{columns.map((c) => <th scope="col" key={c.label}>{c.label}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r[rowKey]}>{columns.map((c) => <td key={c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
