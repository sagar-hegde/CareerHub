import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { msg } from '../../services/api';
import { Spinner } from '../../components/ui';

export default function CompanyPage() {
  const [company, setCompany] = useState(null), [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/companies/mine').then((r) => setCompany(r.data.data)).finally(() => setLoading(false)); }, []);
  const submit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try { const r = await (company ? api.put(`/companies/${company._id}`, f) : api.post('/companies', f)); setCompany(r.data.data); toast.success('Company saved'); } catch (x) { toast.error(msg(x)); }
  };
  if (loading) return <Spinner />;
  return (
    <form onSubmit={submit} className="card space-y-3"><h1 className="text-xl font-semibold text-navy">Company profile</h1>
      {company && <p className="text-sm">{company.isVerified ? 'Verified by admin' : 'Pending verification by admin'}</p>}
      {[['name', 'Company name'], ['location', 'Location'], ['website', 'Website']].map(([k, l]) => <div key={k}><label className="lbl" htmlFor={k}>{l}</label><input id={k} name={k} defaultValue={company?.[k]} required={k === 'name'} className="input" /></div>)}
      <div><label className="lbl" htmlFor="description">Description</label><textarea id="description" name="description" rows="4" defaultValue={company?.description} className="input" /></div>
      <button className="btn btn-p">{company ? 'Save company' : 'Create company'}</button></form>
  );
}
