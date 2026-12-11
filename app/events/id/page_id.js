'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/useUser';
import { fmt, overlaps } from '@/lib/utils';
export default function EventPage() {
  const { id } = useParams();
  const user = useUser();
  const [e, setE] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [clashWith, setClashWith] = useState([]);
  const [results, setResults] = useState([]);
  const [certs, setCerts] = useState([]);
  const [msg, setMsg] = useState('');
  const load = async () => {
    const { data } = await supabase.from('events').select('*, clubs(name,slug)').eq('id', id).single();
    setE(data);
    const r = await supabase.from('results').select('*').eq('event_id', id).order('rank');
    setResults(r.data || []);
    if (user) {
      const { data: regs } = await supabase.from('registrations').select('event_id, events(*)').eq('user_id', user.id);
      setRegistered((regs || []).some((x) => x.event_id === id));
      setClashWith((regs || []).map((x) => x.events).filter((o) => o && o.id !== id && data && overlaps(o, data)));
      const c = await supabase.from('certificates').select('*').eq('event_id', id).eq('recipient_email', user.email);
      setCerts(c.data || []);
    }
  };
  useEffect(() => { load(); }, [id, user]);
  if (!e) return <p>Loading event…</p>;
  const closed = (e.reg_deadline && new Date(e.reg_deadline) < new Date()) || new Date(e.ends_at) < new Date();
  const toggle = async () => {
    setMsg('');
    const res = registered
      ? await supabase.from('registrations').delete().eq('event_id', id).eq('user_id', user.id)
      : await supabase.from('registrations').insert({ event_id: id, user_id: user.id, user_email: user.email });
    if (res.error) setMsg(res.error.message); else load();
  };
  return (
    <>
      <p className="meta"><Link href={`/clubs/${e.clubs?.slug}`}>{e.clubs?.name}</Link></p>
      <h1>{e.title}</h1>
      {e.poster_url && <img src={e.poster_url} alt={`Poster for ${e.title}`} className="poster" />}
      <div className="panel">
        <p><b>When:</b> {fmt(e.starts_at)} to {fmt(e.ends_at)}</p>
        <p><b>Where:</b> {e.venue || 'To be announced'} ({e.mode})</p>
        <p><b>Eligibility:</b> {e.eligibility}</p>
        <p><b>Register by:</b> {fmt(e.reg_deadline)}</p>
        <p>{e.description}</p>
        {user === null && <Link href="/login" className="btn">Sign in to register</Link>}
        {user && (
          <button className="btn" disabled={closed && !registered} onClick={toggle}>
            {registered ? 'Cancel registration' : closed ? 'Registration closed' : 'Register'}
          </button>
        )}
        {clashWith.length > 0 && !registered && (
          <p className="warn">Clash: this overlaps with {clashWith.map((c) => c.title).join(', ')}.</p>
        )}
        {msg && <p className="warn">{msg}</p>}
      </div>
      {results.length > 0 && (
        <div className="panel">
          <h2>Results</h2>
          <table><thead><tr><th>Rank</th><th>Participant / Team</th><th>Note</th></tr></thead>
            <tbody>{results.map((r) => <tr key={r.id}><td>{r.rank}</td><td>{r.participant}</td><td>{r.note}</td></tr>)}</tbody></table>
        </div>
      )}
      {certs.length > 0 && (
        <div className="panel">
          <h2>Your certificate</h2>
          {certs.map((c) => <p key={c.id}><a className="btn alt" href={c.file_url} target="_blank" rel="noreferrer">Download certificate</a></p>)}
        </div>
      )}
    </>
  );
}
