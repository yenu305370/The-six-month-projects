'use client';
import { useState } from 'react';
import { Field } from './ui';
import { useToast } from './Providers';
import { openDispute } from '@/lib/actions';
const REASONS = ['Vehicle condition', 'Late return', 'Damage', 'Payment issue', 'Other'];
export default function DisputeForm({ bookingId }) {
  const toast = useToast(); const [open, setOpen] = useState(false); const [reason, setReason] = useState(''); const [description, setDescription] = useState(''); const [err, setErr] = useState('');
  if (!open) return <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>Raise an issue</button>;
  const submit = (e) => { e.preventDefault(); const r = openDispute({ bookingId, reason, description }); if (r.ok) toast('Dispute opened. An admin will review it.'); else { setErr(r.error); toast(r.error, 'error'); } };
  return (
    <form className="card stack" onSubmit={submit} noValidate>
      <h3>Raise an issue</h3>
      <Field id="reason" label="Reason"><select id="reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}><option value="">Choose…</option>{REASONS.map((r) => <option key={r}>{r}</option>)}</select></Field>
      <Field id="desc" label="What happened?" error={err}><textarea id="desc" className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
      <div className="row"><button className="btn btn-danger" type="submit">Submit dispute</button><button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>Cancel</button></div>
    </form>
  );
}
