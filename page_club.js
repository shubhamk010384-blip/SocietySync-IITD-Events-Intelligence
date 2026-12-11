'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import EventCard from '@/components/EventCard';
export default function ClubPage() {
  const { slug } = useParams();
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  useEffect(() => {
    supabase.from('clubs').select('*').eq('slug', slug).single().then(({ data }) => {
      setClub(data);
      if (data) supabase.from('events').select('*, clubs(name,slug)').eq('club_id', data.id)
        .order('starts_at', { ascending: false }).then(({ data: ev }) => setEvents(ev || []));
    });
  }, [slug]);
  if (!club) return <p>Loading club…</p>;
  return (
    <>
      <h1>{club.name}</h1>
      <p className="sub">{club.description}</p>
      <div className="grid">{events.map((e) => <EventCard key={e.id} e={e} />)}</div>
      {!events.length && <p className="sub">This club has not posted events yet.</p>}
    </>
  );
}
