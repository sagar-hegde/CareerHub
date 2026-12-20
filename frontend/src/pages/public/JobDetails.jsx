import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Spinner, ErrorBox, money } from '../../components/ui';

export default function JobDetails() {
  const { id } = useParams(); const { user } = useAuth();
  const { data: job, loading, error } = useFetch(`/jobs/${id}`);
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  if (loading) return <Spinner />;
  if (error) return <div className="mx-auto max-w-3xl p-6"><ErrorBox text={error} /><Link to="/jobs" className="btn mt-4">Back to jobs</Link></div>;

  const apply = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post(`/applications/${id}`, new FormData(e.target)); toast.success('Application submitted'); setDone(true); }
    catch (err) { toast.error(msg(err)); } finally { setBusy(false); }
  };
  const save = async () => { try { await api.post(`/saved-jobs/${id}`); toast.success('Job saved'); } catch (err) { toast.error(msg(err)); } };

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 md:grid-cols-3">
      <article className="card md:col-span-2">
        <h1 className="text-2xl font-bold text-navy">{job.title}</h1>
        <p className="text-slate-600">{job.companyId?.name}, {job.location}</p>
        <p className="mt-2 text-sm">{job.employmentType}, {job.experience}, {job.openings} opening(s), {money(job.salaryMin)} to {money(job.salaryMax)}</p>
        <p className="text-sm text-slate-500">Apply by {new Date(job.applicationDeadline).toLocaleDateString()}</p>
        <h2 className="mt-6 font-semibold">About the role</h2><p className="whitespace-pre-line text-sm">{job.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">{job.skills.map((s) => <span key={s} className="rounded-full bg-tint px-3 py-1 text-xs text-navy">{s}</span>)}</div>
      </article>
      <aside className="card h-fit">
        {!user ? <><p className="mb-3 text-sm">Log in as a job seeker to apply.</p><Link to="/login" className="btn btn-p w-full">Log in</Link></>
          : user.role !== 'candidate' ? <p className="text-sm text-slate-500">Only job seekers can apply.</p>
          : done ? <p className="text-sm text-green-700">Applied. Track it under My applications.</p>
          : <form onSubmit={apply} className="space-y-3">
              <h2 className="font-semibold">Apply now</h2>
              <div><label className="lbl" htmlFor="resume">Resume (PDF, DOC, DOCX, max 2MB)</label><input id="resume" name="resume" type="file" accept=".pdf,.doc,.docx" className="input" />
                <p className="mt-1 text-xs text-slate-500">{user.resumeUrl ? 'Leave empty to use your profile resume.' : 'No profile resume saved, so attach one.'}</p></div>
              <div><label className="lbl" htmlFor="cl">Cover letter (optional)</label><textarea id="cl" name="coverLetter" rows="4" className="input" /></div>
              <button className="btn btn-p w-full" disabled={busy}>{busy ? 'Submitting…' : 'Apply Now'}</button>
              <button type="button" className="btn w-full" onClick={save}>Save job</button>
            </form>}
      </aside>
    </div>
  );
}
