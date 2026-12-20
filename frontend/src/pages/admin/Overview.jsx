import useFetch from '../../hooks/useFetch';
import { ErrorBox, Spinner } from '../../components/ui';

export default function Overview() {
  const { data, loading, error } = useFetch('/admin/dashboard');
  if (loading) return <Spinner />;
  const cards = data ? [['Registered users', data.users], ['Job seekers', data.candidates], ['Recruiters', data.recruiters], ['Job listings', data.jobs], ['Pending approval', data.pendingJobs], ['Applications', data.applications]] : [];
  return (<div><h1 className="mb-4 text-xl font-semibold text-navy">Platform overview</h1><ErrorBox text={error} />
    <div className="grid gap-4 sm:grid-cols-3">{cards.map(([l, v]) => <div key={l} className="card"><p className="text-3xl font-bold text-navy">{v}</p><p className="text-sm text-slate-500">{l}</p></div>)}</div></div>);
}
