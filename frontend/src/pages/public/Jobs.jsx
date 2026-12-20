import { useSearchParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { JobCard, Spinner, Empty, ErrorBox } from '../../components/ui';
import { TYPES, LEVELS } from '../../utils/constants';

export default function Jobs() {
  const [sp, setSp] = useSearchParams();
  const params = Object.fromEntries(sp);
  const { data, loading, error } = useFetch('/jobs', params);
  const submit = (e) => { e.preventDefault(); setSp(Object.fromEntries(Object.entries(Object.fromEntries(new FormData(e.target))).filter(([, v]) => v))); };
  const page = +(params.page || 1);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <form onSubmit={submit} key={sp.toString()} className="card grid gap-3 md:grid-cols-6">
        <input name="q" defaultValue={params.q} placeholder="Job title" className="input" aria-label="Job title" />
        <input name="company" defaultValue={params.company} placeholder="Company" className="input" aria-label="Company" />
        <input name="location" defaultValue={params.location} placeholder="Location" className="input" aria-label="Location" />
        <select name="employmentType" defaultValue={params.employmentType} className="input" aria-label="Employment type"><option value="">Any type</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <select name="experience" defaultValue={params.experience} className="input" aria-label="Experience"><option value="">Any level</option>{LEVELS.map((t) => <option key={t}>{t}</option>)}</select>
        <button className="btn btn-p">Search</button>
      </form>
      <div className="mt-6"><ErrorBox text={error} />
        {loading ? <Spinner /> : data?.jobs.length ? (<>
          <p className="mb-3 text-sm text-slate-500">{data.total} jobs found</p>
          <div className="grid gap-4 md:grid-cols-3">{data.jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button className="btn" disabled={page <= 1} onClick={() => setSp({ ...params, page: page - 1 })}>Previous</button>
            <span className="text-sm">Page {data.page} of {data.pages}</span>
            <button className="btn" disabled={page >= data.pages} onClick={() => setSp({ ...params, page: page + 1 })}>Next</button>
          </div></>) : !error && <Empty text="No jobs match your search. Try different keywords." />}</div>
    </div>
  );
}
