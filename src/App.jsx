import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import OwnerDashboard from './pages/OwnerDashboard';
import AssigneeDashboard from './pages/AssigneeDashboard';
import AssigneeIssueDetail from './pages/AssigneeIssueDetail';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/owner/*" element={<OwnerDashboard />} />
          <Route path="/assignee" element={<AssigneeDashboard />} />
          <Route
            path="/assignee/issue/:issueId"
            element={<AssigneeIssueDetail />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}