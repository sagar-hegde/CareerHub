import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { JobCard, Spinner, Empty } from '../../components/ui';
import { CATEGORIES } from '../../utils/constants';

export default function Home() {
  const nav = useNavigate();
  const { data, loading } = useFetch('/jobs', { limit: 6 });
  const go = (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); nav(`/jobs?${new URLSearchParams(Object.entries(f).filter(([, v]) => v))}`); };
  return (
    <>
      <section className="bg-navy px-4 py-16 text-center text-white">
        <h1 className="text-4xl font-bold">Find Your Dream Job</h1>
        <p className="mt-3 text-blue-200">Search roles from verified companies and track every application in one place.</p>
        <form onSubmit={go} className="mx-auto mt-8 flex max-w-3xl flex-col gap-2 rounded-lg bg-white p-2 md:flex-row">
          <input name="q" placeholder="Job title" className="input text-slate-800" aria-label="Job title" />
          <input name="location" placeholder="Location" className="input text-slate-800" aria-label="Location" />
          <button className="btn btn-p"><Search size={16} />Search</button>
        </form>
      </section>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12">
        <section><h2 className="mb-4 text-xl font-semibold text-navy">Popular categories</h2>
          <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Link key={c} to={`/jobs?q=${c}`} className="btn">{c}</Link>)}</div></section>
        <section><h2 className="mb-4 text-xl font-semibold text-navy">Featured jobs</h2>
          {loading ? <Spinner /> : data?.jobs.length ? <div className="grid gap-4 md:grid-cols-3">{data.jobs.map((j) => <JobCard key={j._id} job={j} />)}</div> : <Empty text="No jobs yet. Run the seed script to add demo data." />}</section>
        <section><h2 className="mb-4 text-xl font-semibold text-navy">How it works</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[['Create an account', 'Sign up as a job seeker or recruiter.'], ['Search and apply', 'Filter jobs and apply with your resume.'], ['Track progress', 'Follow every status change and interview.']].map(([t, d]) => <div key={t} className="card"><h3 className="font-semibold">{t}</h3><p className="text-sm text-slate-600">{d}</p></div>)}
          </div></section>
        <section className="card bg-tint text-center"><h2 className="text-xl font-semibold text-navy">Hiring or looking for work?</h2>
          <Link to="/register" className="btn btn-p mt-4">Create a free account</Link></section>
      </div>
    </>
  );
}
