import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { Badge, Empty, ErrorBox, Spinner } from '../../components/ui';

export default function Applications() {
  const { data, loading, error } = useFetch('/applications/my');
  if (loading) return <Spinner />;
  return (
    <div><h1 className="mb-4 text-xl font-semibold text-navy">My applications</h1><ErrorBox text={error} />
      {data?.length === 0 ? <Empty text="You have not applied to any jobs yet." /> : (
        <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50"><tr><th className="p-3">Job</th><th className="p-3">Company</th><th className="p-3">Applied</th><th className="p-3">Status</th></tr></thead>
          <tbody>{data?.map((a) => <tr key={a._id} className="border-t">
            <td className="p-3">{a.jobId ? <Link className="text-blue-700" to={`/jobs/${a.jobId._id}`}>{a.jobId.title}</Link> : 'Removed job'}</td>
            <td className="p-3">{a.jobId?.companyId?.name}</td><td className="p-3">{new Date(a.createdAt).toLocaleDateString()}</td><td className="p-3"><Badge v={a.status} /></td></tr>)}</tbody>
        </table></div>)}</div>
  );
}
