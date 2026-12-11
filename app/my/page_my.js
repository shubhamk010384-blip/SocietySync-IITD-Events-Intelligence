'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/useUser';
import { fmt, findClashes, makeICS } from '@/lib/utils';
export default function My() {
  const user = useUser();
  const [events, setEvents] = useState([]);
  const [certs, setCerts] = useState([]);
  useEffect(() => {
    if (!user) return;
    supabase.from('registrations').select('events(*, clubs(name))').eq('user_id', user.id).then(({ data }) =>
      setEvents((data || []).map((r) => r.events).filter(Boolean).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))));
    supabase.from('certificates').select('*, events(title)').eq('recipient_email', user.email).then(({ data }) => setCerts(data || []));
  }, [user]);
  if (user === null) return <p><Link href="/login" className="btn">Sign in</Link> to see your calendar.</p>;
  const clashes = findClashes(events);
  const download = () => {
    const url = URL.createObjectURL(new Blob([makeICS(events)], { type: 'text/calendar' }));
    const a = document.createElement('a'); a.href = url; a.download = 'societysync.ics'; a.click();
  };
  return (
    <>
      <h1>My calendar</h1>
      <p className="sub">Events you registered for, in time order.</p>
      {clashes.map(([a, b], i) => <p key={i} className="warn">Clash: {a.title} overlaps with {b.title}</p>)}
      <div className="panel">
        {events.length === 0 && <p>You have not registered for anything yet. <Link href="/" className="meta">Browse events</Link></p>}
        {events.map((e) => (
          <p key={e.id}><b>{fmt(e.starts_at)}</b> · <Link href={`/events/${e.id}`}>{e.title}</Link> <span className="small">({e.clubs?.name})</span></p>
        ))}
        {events.length > 0 && <button className="btn alt" onClick={download}>Export to Google/Apple Calendar (.ics)</button>}
      </div>
      <h2>My certificates</h2>
      <div className="panel">
        {certs.length === 0 && <p className="small">Certificates issued to {user?.email} will appear here.</p>}
        {certs.map((c) => <p key={c.id}>{c.events?.title}: <a className="meta" href={c.file_url} target="_blank" rel="noreferrer">Download</a></p>)}
      </div>
    </>
  );
}
