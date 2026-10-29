'use client';
import { useState } from 'react';
import { initializeSeedData, getBookings } from '@/lib/db';
import { KEYS, readSession, writeSession, removeSession } from '@/lib/storage';
import { signInAsDemo, safeReturnPath } from '@/lib/auth';
import { requestBooking, transitionBooking } from '@/lib/actions';
import { addDays, todayISO } from '@/lib/format';
import { PageHeader } from './ui';

export default function SafetyTests() {
  const [rows, setRows] = useState(null);
  const run = () => {
    initializeSeedData();
    const saved = readSession(KEYS.session, null); const out = [];
    const snap = () => JSON.stringify(getBookings());
    try {
      removeSession(KEYS.session); let before = snap();
      let r = requestBooking({ carId: 'car_2', startDate: addDays(todayISO(), 40), endDate: addDays(todayISO(), 41) });
      out.push({ name: '1. Signed-out write attempt', expect: '“Not signed in”, no booking created', got: r.error, pass: !r.ok && r.error === 'Not signed in' && snap() === before });
      signInAsDemo('u_yonas'); before = snap(); // bk_4 belongs to Selam
      r = transitionBooking('bk_4', 'cancelled');
      out.push({ name: '2. Cross-user ownership attempt', expect: '“Not yours”, no data change', got: r.error, pass: !r.ok && r.error === 'Not yours' && snap() === before });
      const bad = ['https://example.com', '//evil.com', '/\\evil.com', 'javascript:alert(1)'].map((x) => safeReturnPath(x));
      out.push({ name: '3. Unsafe return URL', expect: 'external targets fall back to “/”', got: bad.join(' , '), pass: bad.every((x) => x === '/') && safeReturnPath('/cars?x=1') === '/cars?x=1' });
      before = snap(); r = transitionBooking('bk_1', 'confirmed');
      out.push({ name: '4. Invalid lifecycle transition', expect: 'refused, no data change', got: r.error, pass: !r.ok && snap() === before });
      signInAsDemo('u_mekdes'); before = snap(); r = requestBooking({ carId: 'car_2', startDate: addDays(todayISO(), 40), endDate: addDays(todayISO(), 41) });
      out.push({ name: '5. Suspended user action', expect: 'blocked, no booking created', got: r.error, pass: !r.ok && snap() === before });
    } finally { if (saved) writeSession(KEYS.session, saved); else removeSession(KEYS.session); }
    setRows(out);
  };
  return (
    <div className="container page">
      <PageHeader title="Safety tests" sub="Runs the required misuse scenarios against the real action functions. Your current session is restored afterwards." actions={<button className="btn btn-primary" onClick={run}>Run tests</button>} />
      <p className="muted">These prove that ordinary misuse is refused in the UI layer. They do not make browser storage secure.</p>
      {rows && (<div className="table-wrap" style={{ marginTop: '1rem' }}><table><caption className="sr-only">Test results</caption><thead><tr><th>Test</th><th>Expected</th><th>Actual</th><th>Result</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name}><td>{r.name}</td><td>{r.expect}</td><td>{r.got}</td><td><span className={`badge ${r.pass ? 'b-green' : 'b-red'}`}>{r.pass ? 'Pass' : 'Fail'}</span></td></tr>)}</tbody></table></div>)}
    </div>
  );
}
