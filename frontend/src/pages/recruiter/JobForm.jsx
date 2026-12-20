import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import { TYPES, LEVELS } from '../../utils/constants';

const blank = { title: '', description: '', location: '', salaryMin: '', salaryMax: '', skills: '', experience: 'Junior', employmentType: 'Full-time', openings: 1, applicationDeadline: '', status: 'open' };

export default function JobForm() {
  const { id } = useParams(); const nav = useNavigate();
  const [f, setF] = useState(blank), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {
    if (id) api.get(`/jobs/${id}`).then((r) => { const j = r.data.data; setF({ ...j, skills: j.skills.join(', '), applicationDeadline: j.applicationDeadline.slice(0, 10) }); }).catch((e) => setErr(msg(e)));
  }, [id]);
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const body = { ...f, skills: f.skills };
      await (id ? api.put(`/jobs/${id}`, body) : api.post('/jobs', body));
      toast.success(id ? 'Job updated' : 'Job submitted for approval'); nav('/dashboard/recruiter/jobs');
    } catch (x) { setErr(msg(x)); } finally { setBusy(false); }
  };
  const field = (name, label, props = {}) => <div><label className="lbl" htmlFor={name}>{label}</label><input id={name} name={name} value={f[name] ?? ''} onChange={set} className="input" {...props} /></div>;
  return (
    <form onSubmit={submit} className="card space-y-3"><h1 className="text-xl font-semibold text-navy">{id ? 'Edit job' : 'Post a job'}</h1>
      {err && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
      {field('title', 'Job title')}
      <div><label className="lbl" htmlFor="description">Description</label><textarea id="description" name="description" rows="5" value={f.description} onChange={set} className="input" /></div>
      <div className="grid gap-3 md:grid-cols-2">{field('location', 'Location')}{field('skills', 'Required skills (comma separated)')}
        {field('salaryMin', 'Minimum salary', { type: 'number' })}{field('salaryMax', 'Maximum salary', { type: 'number' })}
        <div><label className="lbl" htmlFor="experience">Experience level</label><select id="experience" name="experience" value={f.experience} onChange={set} className="input">{LEVELS.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label className="lbl" htmlFor="employmentType">Employment type</label><select id="employmentType" name="employmentType" value={f.employmentType} onChange={set} className="input">{TYPES.map((x) => <option key={x}>{x}</option>)}</select></div>
        {field('openings', 'Number of openings', { type: 'number', min: 1 })}{field('applicationDeadline', 'Application deadline', { type: 'date' })}</div>
      {id && <div><label className="lbl" htmlFor="status">Status</label><select id="status" name="status" value={f.status} onChange={set} className="input"><option value="open">Open</option><option value="closed">Closed</option></select></div>}
      <button className="btn btn-p" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Submit job'}</button></form>
  );
}
