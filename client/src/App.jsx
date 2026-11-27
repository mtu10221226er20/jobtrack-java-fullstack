import { Navigate, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import ForRecruiters from './pages/ForRecruiters';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

import SeekerDashboard from './pages/seeker/SeekerDashboard';
import MyApplications from './pages/seeker/MyApplications';
import SavedJobs from './pages/seeker/SavedJobs';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import RecruiterJobs from './pages/recruiter/RecruiterJobs';
import JobApplicants from './pages/recruiter/JobApplicants';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:jobId" element={<JobDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="for-recruiters" element={<ForRecruiters />} />

        <Route
          path="seeker"
          element={
            <ProtectedRoute role="SEEKER">
              <SeekerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="seeker/applications"
          element={
            <ProtectedRoute role="SEEKER">
              <MyApplications />
            </ProtectedRoute>
          }
        />
        <Route
          path="seeker/saved"
          element={
            <ProtectedRoute role="SEEKER">
              <SavedJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="seeker/profile"
          element={
            <ProtectedRoute role="SEEKER">
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="recruiter"
          element={
            <ProtectedRoute role="RECRUITER">
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="recruiter/jobs"
          element={
            <ProtectedRoute role="RECRUITER">
              <RecruiterJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="recruiter/jobs/:jobId/applicants"
          element={
            <ProtectedRoute role="RECRUITER">
              <JobApplicants />
            </ProtectedRoute>
          }
        />
        <Route
          path="recruiter/profile"
          element={
            <ProtectedRoute role="RECRUITER">
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route path="dashboard" element={<Navigate to="/seeker" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
