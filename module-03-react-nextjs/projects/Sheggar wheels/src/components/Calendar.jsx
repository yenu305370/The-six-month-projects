'use client';

import { isISODate, todayISO, toISODate } from '@/lib/format';

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function toDateSet(value) {
  const dates = value instanceof Set ? [...value] : Array.isArray(value) ? value : [];
  return new Set(dates.filter(isISODate));
}

function Month({ year, month, blocked, booked, onToggle, today }) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create unique IDs for empty lead cells so we never need the map index
  const leadCells = Array.from({ length: lead }, (_, i) => ({
    id: `empty-${year}-${month}-${i + 1}`,
    date: null,
  }));

  const dayCells = Array.from({ length: daysInMonth }, (_, i) => {
    const isoString = toISODate(new Date(year, month, i + 1));
    return {
      id: isoString,
      date: isoString,
    };
  });

  const cells = [...leadCells, ...dayCells];

  const monthTitle = first.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="cal">
      <h4>{monthTitle}</h4>
      <div className="cal-grid" role="grid">
        {DOW.map((dayName, i) => (
          <div key={`dow-${dayName}-${i}`} className="dow" aria-hidden="true">
            {dayName}
          </div>
        ))}

        {cells.map((cell) => {
          if (!cell.date) {
            return <div key={cell.id} aria-hidden="true" />;
          }

          const d = cell.date;
          const past = d < today;
          const isB = blocked.has(d);
          const isBk = booked.has(d);

          const classNames = [
            'day',
            isB && 'blocked',
            isBk && 'booked',
            past && 'past',
          ].filter(Boolean).join(' ');

          const label = `${d}${isB ? ', blocked by owner' : ''}${isBk ? ', booked' : ''}`;
          const dayNumber = Number(d.slice(8));

          if (onToggle && !past && !isBk) {
            return (
              <button
                key={cell.id}
                type="button"
                className={classNames}
                aria-pressed={isB}
                aria-label={label}
                onClick={() => onToggle(d)}
              >
                {dayNumber}
              </button>
            );
          }

          return (
            <div key={cell.id} className={classNames} aria-label={label}>
              {dayNumber}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Calendar({ blocked = [], booked = [], onToggle, months = 2 }) {
  const today = todayISO();
  const now = new Date();
  const blockedSet = toDateSet(blocked);
  const bookedSet = toDateSet(booked);
  const requestedMonths = Number(months);
  const monthCount = Number.isFinite(requestedMonths)
    ? Math.min(12, Math.max(1, Math.floor(requestedMonths)))
    : 2;

  return (
    <div>
      <div className="cal-wrap">
        {Array.from({ length: monthCount }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
          const monthKey = `${d.getFullYear()}-${d.getMonth()}`;

          return (
            <Month
              key={monthKey}
              year={d.getFullYear()}
              month={d.getMonth()}
              blocked={blockedSet}
              booked={bookedSet}
              onToggle={onToggle}
              today={today}
            />
          );
        })}
      </div>

      <p className="legend" style={{ marginTop: '.75rem' }}>
        <span>
          <i style={{ background: 'var(--clay-soft)' }} />
          {' '}Blocked by owner
        </span>
        <span>
          <i style={{ background: 'var(--sky-soft)' }} />
          {' '}Booked
        </span>
        <span>
          <i style={{ background: 'var(--paper)', border: '1px solid var(--line)' }} />
          {' '}Available
        </span>
      </p>
    </div>
  );
}
