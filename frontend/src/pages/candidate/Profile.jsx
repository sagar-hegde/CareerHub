import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth(); const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); setBusy(true);
    try { const r = await api.put('/users/profile', { name: f.name, phone: f.phone, skills: f.skills.split(',').map((s) => s.trim()).filter(Boolean) }); setUser(r.data.data); toast.success('Profile updated'); }
    catch (x) { toast.error(msg(x)); } finally { setBusy(false); }
  };
  const upload = async (e) => {
    e.preventDefault(); const fd = new FormData(e.target);
    try { const r = await api.post('/users/resume', fd); setUser(r.data.data); toast.success('Resume uploaded'); e.target.reset(); } catch (x) { toast.error(msg(x)); }
  };
  return (
    <div className="space-y-6">
      <form onSubmit={save} className="card space-y-3"><h1 className="text-xl font-semibold text-navy">Profile</h1>
        <div><label className="lbl" htmlFor="n">Name</label><input id="n" name="name" defaultValue={user.name} required className="input" /></div>
        <div><label className="lbl" htmlFor="p">Phone</label><input id="p" name="phone" defaultValue={user.phone} className="input" /></div>
        <div><label className="lbl" htmlFor="s">Skills (comma separated)</label><input id="s" name="skills" defaultValue={user.skills?.join(', ')} className="input" /></div>
        <button className="btn btn-p" disabled={busy}>Save profile</button></form>
      <form onSubmit={upload} className="card space-y-3"><h2 className="font-semibold">Resume</h2>
        {user.resumeUrl ? <a className="text-sm text-blue-700" href={user.resumeUrl} target="_blank" rel="noreferrer">View current resume</a> : <p className="text-sm text-slate-500">No resume uploaded yet.</p>}
        <input name="resume" type="file" accept=".pdf,.doc,.docx" required className="input" /><button className="btn btn-p">Upload resume</button></form>
    </div>
  );
}
