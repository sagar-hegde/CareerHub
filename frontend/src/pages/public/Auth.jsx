import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { msg } from '../../services/api';

function AuthForm({ mode }) {
  const { user, login, register } = useAuth(); const nav = useNavigate();
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const reg = mode === 'register';
  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    const f = Object.fromEntries(new FormData(e.target));
    try { await (reg ? register(f) : login(f)); toast.success(reg ? 'Account created' : 'Welcome back'); nav('/dashboard'); }
    catch (x) { setErr(msg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={submit} className="card space-y-4">
        <h1 className="text-2xl font-bold text-navy">{reg ? 'Create your account' : 'Log in'}</h1>
        {err && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
        {reg && <div><label className="lbl" htmlFor="name">Full name</label><input id="name" name="name" required className="input" /></div>}
        <div><label className="lbl" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></div>
        <div><label className="lbl" htmlFor="password">Password{reg && ' (min 8 characters)'}</label><input id="password" name="password" type="password" required minLength={reg ? 8 : 1} className="input" /></div>
        {reg && <div><label className="lbl" htmlFor="role">I am a</label><select id="role" name="role" className="input"><option value="candidate">Job seeker</option><option value="recruiter">Recruiter</option></select></div>}
        <button className="btn btn-p w-full" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Sign up' : 'Log in'}</button>
        <p className="text-center text-sm">{reg ? <>Already registered? <Link className="text-blue-700" to="/login">Log in</Link></> : <>New here? <Link className="text-blue-700" to="/register">Create an account</Link></>}</p>
      </form>
    </div>
  );
}
export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
