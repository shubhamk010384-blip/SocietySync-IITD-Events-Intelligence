export const fmt = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
export const overlaps = (a, b) =>
  new Date(a.starts_at) < new Date(b.ends_at) && new Date(b.starts_at) < new Date(a.ends_at);
export const findClashes = (events) => {
  const out = [];
  for (let i = 0; i < events.length; i++)
    for (let j = i + 1; j < events.length; j++)
      if (overlaps(events[i], events[j])) out.push([events[i], events[j]]);
  return out;
};
const ics = (d) => new Date(d).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
export const makeICS = (events) =>
  ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SocietySync//EN']
    .concat(
      events.flatMap((e) => [
        'BEGIN:VEVENT', `UID:${e.id}@societysync`, `DTSTART:${ics(e.starts_at)}`,
        `DTEND:${ics(e.ends_at)}`, `SUMMARY:${e.title}`, `LOCATION:${e.venue || ''}`, 'END:VEVENT',
      ])
    )
    .concat('END:VCALENDAR').join('\r\n');
export async function uploadFile(supabase, file, folder) {
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-z0-9.]/gi, '_')}`;
  const { error } = await supabase.storage.from('media').upload(path, file);
  if (error) throw error;
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}
