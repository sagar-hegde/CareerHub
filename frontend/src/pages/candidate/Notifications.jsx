import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { Empty, ErrorBox, Spinner } from '../../components/ui';

export default function Notifications() {
  const { data, loading, error, reload } = useFetch('/notifications');
  if (loading) return <Spinner />;
  return (
    <div><h1 className="mb-4 text-xl font-semibold text-navy">Notifications</h1><ErrorBox text={error} />
      {data?.length === 0 ? <Empty text="You are all caught up." /> : <ul className="space-y-2">{data?.map((n) => (
        <li key={n._id} className={`card flex items-start justify-between gap-3 ${n.isRead ? 'opacity-60' : 'border-blue-300'}`}>
          <div><p className="font-medium">{n.title}</p><p className="text-sm text-slate-600">{n.message}</p></div>
          {!n.isRead && <button className="btn" onClick={() => api.patch(`/notifications/${n._id}/read`).then(reload)}>Mark read</button>}</li>))}</ul>}</div>
  );
}
