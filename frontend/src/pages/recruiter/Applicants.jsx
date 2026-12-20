import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { Empty, ErrorBox, Spinner } from '../../components/ui';
import { STATUSES } from '../../utils/constants';

export default function Applicants() {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(`/applications/job/${id}`);
  const setStatus = async (a, status) => { try { await api.patch(`/applications/${a._id}/status`, { status }); toast.success('Status updated'); reload(); } catch (e) { toast.error(msg(e)); } };
  const schedule = async (a) => {
    const when = window.prompt('Interview date and time (e.g. 2026-12-30 15:00)'); if (!when) return;
    const d = new Date(when.replace(' ', 'T')); if (isNaN(d)) return toast.error('Invalid date');
    const link = window.prompt('Meeting link (optional)') || undefined;
    try { await api.post('/interviews', { applicationId: a._id, interviewDate: d.toISOString(), interviewMode: 'Online', meetingLink: link }); toast.success('Interview scheduled'); reload(); } catch (e) { toast.error(msg(e)); }
  };
  if (loading) return <Spinner />;
  return (
    <div><Link to="/dashboard/recruiter/jobs" className="text-sm text-blue-700">Back to my jobs</Link>
      <h1 className="my-3 text-xl font-semibold text-navy">Applicants{data && `: ${data.job.title}`}</h1><ErrorBox text={error} />
      {data?.applications.length === 0 ? <Empty text="No applications yet." /> : (
        <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50"><tr><th className="p-3">Candidate</th><th className="p-3">Skills</th><th className="p-3">Resume</th><th className="p-3">Status</th><th className="p-3"></th></tr></thead>
          <tbody>{data?.applications.map((a) => <tr key={a._id} className="border-t align-top">
            <td className="p-3"><p className="font-medium">{a.candidateId?.name}</p><p className="text-slate-500">{a.candidateId?.email}</p>{a.coverLetter && <p className="mt-1 max-w-xs text-xs text-slate-600">{a.coverLetter}</p>}</td>
            <td className="p-3">{a.candidateId?.skills?.join(', ')}</td>
            <td className="p-3"><a className="text-blue-700" href={a.resumeUrl} target="_blank" rel="noreferrer" download>Download</a></td>
            <td className="p-3"><select aria-label="Application status" className="input" value={a.status} onChange={(e) => setStatus(a, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
            <td className="p-3"><button className="btn" onClick={() => schedule(a)}>Schedule interview</button></td></tr>)}</tbody>
        </table></div>)}</div>
  );
}
