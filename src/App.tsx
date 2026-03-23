/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import EducatorTools from './pages/EducatorTools';
import AdminDashboard from './pages/AdminDashboard';
import Settings from './pages/Settings';
import MyCourses from './pages/MyCourses';
import SubjectLessons from './pages/SubjectLessons';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Creators from './pages/Creators';
import Support from './pages/Support';
import LessonView from './pages/LessonView';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/courses" element={<MyCourses />} />
            <Route path="/educator" element={<EducatorTools />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/subject/:subjectName" element={<SubjectLessons />} />
            <Route path="/lesson/:courseId" element={<LessonView />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/creators" element={<Creators />} />
            <Route path="/support" element={<Support />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}


