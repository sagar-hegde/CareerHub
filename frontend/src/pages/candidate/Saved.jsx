import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { JobCard, Empty, ErrorBox, Spinner } from '../../components/ui';

export default function Saved() {
  const { data, loading, error, reload } = useFetch('/saved-jobs');
  const remove = async (id) => { try { await api.delete(`/saved-jobs/${id}`); toast.success('Removed'); reload(); } catch (e) { toast.error(msg(e)); } };
  if (loading) return <Spinner />;
  const items = (data || []).filter((s) => s.jobId);
  return (
    <div><h1 className="mb-4 text-xl font-semibold text-navy">Saved jobs</h1><ErrorBox text={error} />
      {items.length === 0 ? <Empty text="No saved jobs. Use Save job on a job page." /> : (
        <div className="grid gap-4 md:grid-cols-2">{items.map((s) => <div key={s._id}><JobCard job={s.jobId} /><button className="btn btn-d mt-2" onClick={() => remove(s.jobId._id)}>Remove</button></div>)}</div>)}</div>
  );
}
