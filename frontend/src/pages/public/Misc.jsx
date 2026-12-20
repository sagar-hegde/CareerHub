import { Link } from 'react-router-dom';

export const About = () => (
  <div className="mx-auto max-w-3xl px-4 py-12">
    <h1 className="text-3xl font-bold text-navy">About CareerHub</h1>
    <p className="mt-4">CareerHub connects job seekers with recruiters. Candidates search and apply for roles and follow each application. Recruiters post jobs, review applicants, update statuses and schedule interviews. Admins review listings and verify companies to keep the platform trustworthy.</p>
  </div>
);
export const NotFound = () => (
  <div className="px-4 py-20 text-center"><h1 className="text-5xl font-bold text-navy">404</h1><p className="mt-2">We could not find that page.</p><Link to="/" className="btn btn-p mt-6">Back to home</Link></div>
);
