'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/useUser';
export default function Login() {
  const user = useUser();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const send = async () => {
    if (!email.toLowerCase().endsWith('@iitd.ac.in')) return setMsg('Use your @iitd.ac.in email.');
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setMsg(error ? error.message : 'Check your inbox for the sign-in link.');
  };
  if (user) return (
    <div className="panel"><p>Signed in as <b>{user.email}</b></p>
      <button className="btn alt" onClick={() => supabase.auth.signOut()}>Sign out</button></div>
  );
  return (
    <div className="panel" style={{ maxWidth: 420 }}>
      <h1>Sign in</h1>
      <label>IITD email</label>
      <input type="email" placeholder="abc123456@iitd.ac.in" value={email} onChange={(e) => setEmail(e.target.value)} />
      <p><button className="btn" onClick={send}>Email me a sign-in link</button></p>
      {msg && <p className="small">{msg}</p>}
    </div>
  );
}
