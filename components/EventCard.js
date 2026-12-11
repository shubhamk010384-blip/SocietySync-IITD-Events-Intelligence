import Link from 'next/link';
import { fmt } from '@/lib/utils';
export default function EventCard({ e, clash }) {
  const past = new Date(e.ends_at) < new Date();
  return (
    <Link href={`/events/${e.id}`} className="card">
      {e.poster_url && <img src={e.poster_url} alt="" className="thumb" />}
      <div className="cardbody">
        <div className="meta">{e.clubs?.name} · {e.mode}{past ? ' · ended' : ''}</div>
        <h3>{e.title}</h3>
        <p>{fmt(e.starts_at)}{e.venue ? ` at ${e.venue}` : ''}</p>
        <p className="small">{e.eligibility}</p>
        {clash && <p className="warn">Clashes with another event you registered for</p>}
      </div>
    </Link>
  );
}
