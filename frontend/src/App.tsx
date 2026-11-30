import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './context/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';

import LoginPage from './pages/Login/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import JobProfilesPage from './pages/JobProfiles/JobProfilesPage';
import ProfileDetailPage from './pages/JobProfiles/ProfileDetailPage';
import CandidatePage from './pages/Candidate/CandidatePage';
import CandidateReportPage from './pages/Candidate/CandidateReportPage';
import SettingsPage from './pages/Settings/SettingsPage';

/** The old Results page is merged into the job profile's Results step (table, filters and Export to Excel). */
function ReportsRedirect() {
  const { profileId } = useParams<{ profileId: string }>();
  return <Navigate to={`/recruitment/${profileId}`} replace />;
}

function Protected({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  );
}

function App() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route path="/" element={<Protected><DashboardPage /></Protected>} />
            <Route path="/recruitment" element={<Protected><JobProfilesPage /></Protected>} />
            <Route path="/recruitment/:profileId" element={<Protected><ProfileDetailPage /></Protected>} />
            <Route path="/candidate/:profileId/:candidateId" element={<Protected><CandidatePage /></Protected>} />
            {/* Printable reports: no app layout, so only the report prints. */}
            <Route
              path="/candidate/:profileId/:candidateId/print/:kind"
              element={<ProtectedRoute><CandidateReportPage /></ProtectedRoute>}
            />
            <Route path="/reports/:profileId" element={<ReportsRedirect />} />
            <Route path="/settings" element={<Protected><SettingsPage /></Protected>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
