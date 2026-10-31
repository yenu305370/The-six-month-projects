'use client';
import { useDb } from '@/lib/hooks';
import { getAnnouncements } from '@/lib/db';
import { createAnnouncement, setAnnouncementActive } from '@/lib/actions';
import { useToast } from '@/components/Providers';
import { PageHeader, Table, StatusBadge, Loading, Field } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { useAnnouncementStore } from '@/lib/announcement-store';

export default function Announcements() {
  const toast = useToast();
  const { title, message, error, setTitle, setMessage, setError, resetForm } = useAnnouncementStore();
  const { ready, data } = useDb(() => getAnnouncements().sort((a, b) => b.createdAt.localeCompare(a.createdAt)), []);
  if (!ready) return <Loading />;
  const submit = (e) => { e.preventDefault(); const r = createAnnouncement({ title, message }); if (r.ok) { toast('Announcement published.'); resetForm(); } else { setError(r.error); toast(r.error, 'error'); } };
  return (
    <>
      <PageHeader title="Announcements" sub="Active announcements show in a banner at the top of every page." />
      <form className="card stack" onSubmit={submit} style={{ maxWidth: 640 }} noValidate>
        <Field id="t" label="Title"><input id="t" className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field id="m" label="Message" error={error}><textarea id="m" className="textarea" value={message} onChange={(e) => setMessage(e.target.value)} /></Field>
        <div><button className="btn btn-primary" type="submit">Publish announcement</button></div>
      </form>
      <h2 style={{ marginTop: '2rem' }}>History</h2>
      <Table caption="Announcements" rows={data} columns={[{ label: 'Title', key: 'title' }, { label: 'Message', key: 'message' }, { label: 'Created', render: (a) => formatDateTime(a.createdAt) }, { label: 'Status', render: (a) => <StatusBadge status={a.active ? 'active' : 'inactive'} /> }, { label: 'Action', render: (a) => <button className="btn btn-sm btn-ghost" onClick={() => { const r = setAnnouncementActive(a.id, !a.active); toast(r.ok ? 'Updated.' : r.error, r.ok ? 'ok' : 'error'); }}>{a.active ? 'Deactivate' : 'Activate'}</button> }]} />
    </>
  );
}
