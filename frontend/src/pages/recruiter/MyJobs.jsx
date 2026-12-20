import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { Badge, Empty, ErrorBox, Spinner } from '../../components/ui';

export default function MyJobs() {
  const { data, loading, error, reload } = useFetch('/jobs/mine');
  const del = async (j) => {
    if (!window.confirm(`Delete "${j.title}" and its applications?`)) return;
    try { await api.delete(`/jobs/${j._id}`); toast.success('Job deleted'); reload(); } catch (e) { toast.error(msg(e)); }
  };
  if (loading) return <Spinner />;
  const jobs = data || [];
  const stats = [['Jobs posted', jobs.length], ['Total applicants', jobs.reduce((s, j) => s + j.applicants, 0)], ['Awaiting approval', jobs.filter((j) => j.approvalStatus === 'pending').length]];
  return (
    <div><h1 className="mb-4 text-xl font-semibold text-navy">My jobs</h1><ErrorBox text={error} />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">{stats.map(([l, v]) => <div key={l} className="card"><p className="text-2xl font-bold text-navy">{v}</p><p className="text-sm text-slate-500">{l}</p></div>)}</div>
      {jobs.length === 0 ? <Empty text="No jobs yet. Create your company profile, then post a job." /> : (
        <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50"><tr><th className="p-3">Title</th><th className="p-3">Approval</th><th className="p-3">Status</th><th className="p-3">Applicants</th><th className="p-3">Actions</th></tr></thead>
          <tbody>{jobs.map((j) => <tr key={j._id} className="border-t"><td className="p-3">{j.title}</td><td className="p-3"><Badge v={j.approvalStatus} /></td><td className="p-3"><Badge v={j.status} /></td><td className="p-3">{j.applicants}</td>
            <td className="flex gap-2 p-3"><Link className="btn" to={`${j._id}/applicants`}>Applicants</Link><Link className="btn" to={`${j._id}/edit`}>Edit</Link><button className="btn btn-d" onClick={() => del(j)}>Delete</button></td></tr>)}</tbody>
        </table></div>)}</div>
  );
}
