import { Link, Navigate } from 'react-router-dom';
import { MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Spinner = () => <div className="flex justify-center p-10 text-slate-500"><Loader2 className="animate-spin" /></div>;
export const Empty = ({ text }) => <div className="card text-center text-slate-500">{text}</div>;
export const ErrorBox = ({ text }) => text ? <div role="alert" className="card border-red-200 bg-red-50 text-red-700">{text}</div> : null;

const COLORS = { Applied: 'bg-slate-100 text-slate-700', 'Under Review': 'bg-amber-100 text-amber-800', Shortlisted: 'bg-blue-100 text-blue-800',
  'Interview Scheduled': 'bg-purple-100 text-purple-800', Selected: 'bg-green-100 text-green-800', Rejected: 'bg-red-100 text-red-800',
  approved: 'bg-green-100 text-green-800', pending: 'bg-amber-100 text-amber-800', rejected: 'bg-red-100 text-red-800', open: 'bg-green-100 text-green-800', closed: 'bg-slate-200 text-slate-700' };
export const Badge = ({ v }) => <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COLORS[v] || ''}`}>{v}</span>;
export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export const JobCard = ({ job }) => (
  <Link to={`/jobs/${job._id}`} className="card block transition hover:border-blue-400">
    <h3 className="font-semibold text-navy">{job.title}</h3>
    <p className="text-sm text-slate-600">{job.companyId?.name}{job.companyId?.isVerified && ' (verified)'}</p>
    <p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} />{job.location}, {job.employmentType}, {job.experience}</p>
    <p className="mt-2 text-sm font-medium">{money(job.salaryMin)} to {money(job.salaryMax)}</p>
  </Link>
);

export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}
