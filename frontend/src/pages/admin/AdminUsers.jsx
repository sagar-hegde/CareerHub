import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { ErrorBox, Spinner } from '../../components/ui';

export default function AdminUsers() {
  const { data, loading, error, reload } = useFetch('/admin/users');
  const del = async (u) => {
    if (!window.confirm(`Delete ${u.name}? Their jobs and applications are removed too.`)) return;
    try { await api.delete(`/admin/users/${u._id}`); toast.success('User deleted'); reload(); } catch (e) { toast.error(msg(e)); }
  };
  if (loading) return <Spinner />;
  return (
    <div><h1 className="mb-4 text-xl font-semibold text-navy">Manage users</h1><ErrorBox text={error} />
      <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm">
        <thead className="bg-slate-50"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3"></th></tr></thead>
        <tbody>{data?.map((u) => <tr key={u._id} className="border-t"><td className="p-3">{u.name}</td><td className="p-3">{u.email}</td><td className="p-3 capitalize">{u.role}</td>
          <td className="p-3">{u.role !== 'admin' && <button className="btn btn-d" onClick={() => del(u)}>Delete</button>}</td></tr>)}</tbody></table></div></div>
  );
}
