'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import EventCard from '@/components/EventCard';
import Link from 'next/link';
export default function Home() {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [club, setClub] = useState('all');
  const [q, setQ] = useState('');
  const [showPast, setShowPast] = useState(false);
  useEffect(() => {
    supabase.from('clubs').select('*').order('name').then(({ data }) => setClubs(data || []));
    supabase.from('events').select('*, clubs(name,slug)').order('starts_at').then(({ data }) => setEvents(data || []));
  }, []);
  const now = new Date();
  const list = events.filter((e) =>
    (club === 'all' || e.clubs?.slug === club) &&
    (showPast || new Date(e.ends_at) >= now) &&
    (e.title + e.description).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <h1>What's happening on campus</h1>
      <p className="sub">Every society event, with eligibility, deadlines and results.</p>
      <input placeholder="Search events" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">
        <button className={`chip ${club === 'all' ? 'on' : ''}`} onClick={() => setClub('all')}>All clubs</button>
        {clubs.map((c) => (
          <button key={c.id} className={`chip ${club === c.slug ? 'on' : ''}`} onClick={() => setClub(c.slug)}>{c.name}</button>
        ))}
        <button className={`chip ${showPast ? 'on' : ''}`} onClick={() => setShowPast(!showPast)}>Show past events</button>
      </div>
      {club !== 'all' && <p><Link href={`/clubs/${club}`} className="meta">Open the {clubs.find((c) => c.slug === club)?.name} page</Link></p>}
      <div className="grid">{list.map((e) => <EventCard key={e.id} e={e} />)}</div>
      {!list.length && <p className="sub">No events match. Try another club or show past events.</p>}
    </>
  );
}
