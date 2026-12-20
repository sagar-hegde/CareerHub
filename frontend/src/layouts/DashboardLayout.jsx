import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = {
  candidate: [['applications', 'My applications'], ['saved', 'Saved jobs'], ['profile', 'Profile and resume'], ['notifications', 'Notifications']],
  recruiter: [['jobs', 'My jobs'], ['jobs/new', 'Post a job'], ['company', 'Company profile'], ['notifications', 'Notifications']],
  admin: [['overview', 'Overview'], ['jobs', 'Manage jobs'], ['users', 'Manage users']],
};
export const defaultPath = (role) => `/dashboard/${role}/${NAV[role][0][0]}`;

export default function DashboardLayout() {
  const { user } = useAuth();
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row">
      <aside className="card h-fit md:w-60 md:shrink-0">
        <p className="font-semibold text-navy">{user.name}</p><p className="mb-3 text-xs capitalize text-slate-500">{user.role}</p>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {NAV[user.role].map(([p, label]) => (
            <NavLink key={p} end to={`/dashboard/${user.role}/${p}`} className={({ isActive }) => `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-tint font-semibold text-navy' : 'hover:bg-slate-100'}`}>{label}</NavLink>))}
          <Link to="/jobs" className="rounded-md px-3 py-2 text-sm hover:bg-slate-100">Browse public jobs</Link>
        </nav>
      </aside>
      <section className="min-w-0 flex-1"><Outlet /></section>
    </div>
  );
}
