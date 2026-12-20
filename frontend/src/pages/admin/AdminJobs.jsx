import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { Badge, Empty, ErrorBox, Spinner } from '../../components/ui';

export default function AdminJobs() {
  const { data, loading, error, reload } = useFetch('/admin/jobs');
  const run = async (fn, ok) => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(msg(e)); } };
  if (loading) return <Spinner />;
  return (
    <div><h1 className="mb-4 text-xl font-semibold text-navy">Manage jobs</h1><ErrorBox text={error} />
      {data?.length === 0 ? <Empty text="No jobs on the platform yet." /> : (
        <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50"><tr><th className="p-3">Job</th><th className="p-3">Company</th><th className="p-3">Approval</th><th className="p-3">Actions</th></tr></thead>
          <tbody>{data?.map((j) => <tr key={j._id} className="border-t"><td className="p-3">{j.title}</td>
            <td className="p-3">{j.companyId?.name} {j.companyId?.isVerified ? '(verified)' : ''}</td><td className="p-3"><Badge v={j.approvalStatus} /></td>
            <td className="flex flex-wrap gap-2 p-3">
              <button className="btn" onClick={() => run(() => api.patch(`/admin/jobs/${j._id}/approval`, { approvalStatus: 'approved' }), 'Job approved')}>Approve</button>
              <button className="btn" onClick={() => run(() => api.patch(`/admin/jobs/${j._id}/approval`, { approvalStatus: 'rejected' }), 'Job rejected')}>Reject</button>
              {j.companyId && <button className="btn" onClick={() => run(() => api.patch(`/admin/companies/${j.companyId._id}/verification`, { isVerified: !j.companyId.isVerified }), 'Company updated')}>{j.companyId.isVerified ? 'Unverify' : 'Verify'} company</button>}
              <button className="btn btn-d" onClick={() => window.confirm(`Remove "${j.title}"?`) && run(() => api.delete(`/jobs/${j._id}`), 'Job removed')}>Remove</button></td></tr>)}</tbody>
        </table></div>)}</div>
  );
}
