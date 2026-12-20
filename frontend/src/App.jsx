import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute, Spinner } from './components/ui';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout, { defaultPath } from './layouts/DashboardLayout';
import Home from './pages/public/Home';
import Jobs from './pages/public/Jobs';
import JobDetails from './pages/public/JobDetails';
import { Login, Register } from './pages/public/Auth';
import { About, NotFound } from './pages/public/Misc';
import Applications from './pages/candidate/Applications';
import Saved from './pages/candidate/Saved';
import Profile from './pages/candidate/Profile';
import Notifications from './pages/candidate/Notifications';
import MyJobs from './pages/recruiter/MyJobs';
import JobForm from './pages/recruiter/JobForm';
import Applicants from './pages/recruiter/Applicants';
import CompanyPage from './pages/recruiter/Company';
import Overview from './pages/admin/Overview';
import AdminJobs from './pages/admin/AdminJobs';
import AdminUsers from './pages/admin/AdminUsers';

const RoleRedirect = () => { const { user } = useAuth(); return user ? <Navigate to={defaultPath(user.role)} replace /> : <Spinner />; };
const Guard = ({ role }) => <ProtectedRoute roles={[role]}><Outlet /></ProtectedRoute>;

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetails />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="about" element={<About />} />
          <Route path="dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<RoleRedirect />} />
            <Route path="candidate" element={<Guard role="candidate" />}>
              <Route path="applications" element={<Applications />} />
              <Route path="saved" element={<Saved />} />
              <Route path="profile" element={<Profile />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>
            <Route path="recruiter" element={<Guard role="recruiter" />}>
              <Route path="jobs" element={<MyJobs />} />
              <Route path="jobs/new" element={<JobForm />} />
              <Route path="jobs/:id/edit" element={<JobForm />} />
              <Route path="jobs/:id/applicants" element={<Applicants />} />
              <Route path="company" element={<CompanyPage />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>
            <Route path="admin" element={<Guard role="admin" />}>
              <Route path="overview" element={<Overview />} />
              <Route path="jobs" element={<AdminJobs />} />
              <Route path="users" element={<AdminUsers />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
