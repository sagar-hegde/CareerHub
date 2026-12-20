import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { user, logout } = useAuth(); const nav = useNavigate();
  const link = ({ isActive }) => `text-sm ${isActive ? 'font-semibold text-white' : 'text-blue-100 hover:text-white'}`;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white"><Briefcase size={20} />CareerHub</Link>
        <nav className="flex flex-wrap items-center gap-5">
          <NavLink to="/jobs" className={link}>Browse jobs</NavLink><NavLink to="/about" className={link}>About</NavLink>
          {user ? (<><NavLink to="/dashboard" className={link}>Dashboard</NavLink><button className="btn" onClick={() => { logout(); nav('/'); }}>Log out</button></>)
            : (<><NavLink to="/login" className={link}>Log in</NavLink><Link to="/register" className="btn">Sign up</Link></>)}
        </nav></div></header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-navy py-6 text-center text-sm text-blue-200">CareerHub, a job portal and recruitment system. Built with the MERN stack.</footer>
    </div>
  );
}
