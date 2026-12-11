'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/useUser';
import { uploadFile } from '@/lib/utils';
const blank = { title: '', description: '', starts_at: '', ends_at: '', venue: '', mode: 'offline', eligibility: 'Open to all IITD students', reg_deadline: '' };
export default function Admin() {
  const user = useUser();
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [clubId, setClubId] = useState('');
  const [f, setF] = useState(blank);
  const [poster, setPoster] = useState(null);
  const [msg, setMsg] = useState('');
  const [evId, setEvId] = useState('');
  const [res, setRes] = useState({ rank: '', participant: '', note: '' });
  const [cert, setCert] = useState({ email: '', file: null });
  const load = async () => {
    const { data } = await supabase.from('club_admins').select('clubs(id,name)').eq('user_id', user.id);
    const cl = (data || []).map((x) => x.clubs);
    setClubs(cl); if (cl[0] && !clubId) setClubId(cl[0].id);
    const ev = await supabase.from('events').select('id,title,club_id').in('club_id', cl.map((c) => c.id)).order('starts_at', { ascending: false });
    setEvents(ev.data || []); if (ev.data?.[0] && !evId) setEvId(ev.data[0].id);
  };
  useEffect(() => { if (user) load(); }, [user]);
  if (user === null) return <p><Link href="/login" className="btn">Sign in</Link> first.</p>;
  if (user && clubs.length === 0) return <p className="sub">Your account is not a club admin yet. Ask the SocietySync maintainer to add you (see README).</p>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ok = (m) => setMsg(m);
  const run = (fn) => async () => { try { setMsg('Working…'); await fn(); } catch (e) { setMsg(e.message); } };
  const createEvent = run(async () => {
    const poster_url = poster ? await uploadFile(supabase, poster, 'posters') : null;
    const row = { ...f, club_id: clubId, poster_url, starts_at: new Date(f.starts_at).toISOString(), ends_at: new Date(f.ends_at).toISOString(), reg_deadline: f.reg_deadline ? new Date(f.reg_deadline).toISOString() : null };
    const { error } = await supabase.from('events').insert(row);
    if (error) throw error; setF(blank); setPoster(null); ok('Event published.'); load();
  });
  const addResult = run(async () => {
    const { error } = await supabase.from('results').insert({ event_id: evId, rank: +res.rank, participant: res.participant, note: res.note });
    if (error) throw error; setRes({ rank: '', participant: '', note: '' }); ok('Result added.');
  });
  const addCert = run(async () => {
    const file_url = await uploadFile(supabase, cert.file, 'certificates');
    const { error } = await supabase.from('certificates').insert({ event_id: evId, recipient_email: cert.email.toLowerCase(), file_url });
    if (error) throw error; setCert({ email: '', file: null }); ok('Certificate uploaded.');
  });
  return (
    <>
      <h1>Club admin</h1>
      {msg && <p className="meta">{msg}</p>}
      <div className="panel">
        <h2>Post an event</h2>
        <label>Club</label>
        <select value={clubId} onChange={(e) => setClubId(e.target.value)}>{clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <label>Title</label><input value={f.title} onChange={set('title')} />
        <label>Description</label><textarea rows={4} value={f.description} onChange={set('description')} />
        <div className="row">
          <div><label>Starts</label><input type="datetime-local" value={f.starts_at} onChange={set('starts_at')} /></div>
          <div><label>Ends</label><input type="datetime-local" value={f.ends_at} onChange={set('ends_at')} /></div>
          <div><label>Registration deadline</label><input type="datetime-local" value={f.reg_deadline} onChange={set('reg_deadline')} /></div>
          <div><label>Venue</label><input value={f.venue} onChange={set('venue')} /></div>
          <div><label>Mode</label><select value={f.mode} onChange={set('mode')}><option>offline</option><option>online</option></select></div>
          <div><label>Eligibility</label><input value={f.eligibility} onChange={set('eligibility')} /></div>
        </div>
        <label>Poster (image)</label><input type="file" accept="image/*" onChange={(e) => setPoster(e.target.files[0])} />
        <p><button className="btn" onClick={createEvent} disabled={!f.title || !f.starts_at || !f.ends_at}>Publish event</button></p>
      </div>
      <div className="panel">
        <h2>Results and certificates</h2>
        <label>Event</label>
        <select value={evId} onChange={(e) => setEvId(e.target.value)}>{events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select>
        <h3>Add a result row</h3>
        <div className="row">
          <input placeholder="Rank (1, 2, 3…)" type="number" value={res.rank} onChange={(e) => setRes({ ...res, rank: e.target.value })} />
          <input placeholder="Participant or team" value={res.participant} onChange={(e) => setRes({ ...res, participant: e.target.value })} />
        </div>
        <input style={{ marginTop: 8 }} placeholder="Note (optional)" value={res.note} onChange={(e) => setRes({ ...res, note: e.target.value })} />
        <p><button className="btn" onClick={addResult} disabled={!evId || !res.rank || !res.participant}>Add result</button></p>
        <h3>Upload a certificate</h3>
        <input placeholder="Recipient IITD email" value={cert.email} onChange={(e) => setCert({ ...cert, email: e.target.value })} />
        <input style={{ marginTop: 8 }} type="file" accept="application/pdf,image/*" onChange={(e) => setCert({ ...cert, file: e.target.files[0] })} />
        <p><button className="btn" onClick={addCert} disabled={!evId || !cert.email || !cert.file}>Upload certificate</button></p>
      </div>
    </>
  );
}
