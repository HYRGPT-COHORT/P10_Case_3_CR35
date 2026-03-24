import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getAllProjects } from '../services/projectService';
import { getAllIssues } from '../services/issueService';
import Sidebar from '../components/Sidebar';
import ProjectDashboard from './ProjectDashboard';
import CreateProject from './CreateProject';
import CreateIssue from './CreateIssue';
import IssueDetail from './IssueDetail';
import EditIssue from './EditIssue';
import './PageStyles.css';

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [projectCount, setProjectCount] = useState(0);
  const [issueCount, setIssueCount] = useState(0);

  const extractList = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.content)) return payload.content;
    return [];
  };

  const normalizeId = (value) => String(value ?? '');

  useEffect(() => {
    const loadCounts = async () => {
      if (!user) return;
      try {
        const userId = user.userId || user.id;

        const projectsRes = await getAllProjects();
        const allProjects = extractList(projectsRes);
        const userProjects = allProjects.filter(
          (p) =>
            normalizeId(p.projectOwner) === normalizeId(userId) ||
            normalizeId(p.projectOwnerId) === normalizeId(userId) ||
            normalizeId(p.ownerId) === normalizeId(userId)
        );
        setProjectCount(userProjects.length);

        const issuesRes = await getAllIssues();
        const allIssues = extractList(issuesRes);
        const projectIds = userProjects.map((p) => normalizeId(p.id || p.projectId));
        const userIssues = allIssues.filter(
          (issue) =>
            normalizeId(issue.createdById) === normalizeId(userId) ||
            projectIds.includes(normalizeId(issue.projectId))
        );
        setIssueCount(userIssues.length);
      } catch (error) {
        console.error('Failed to load counts:', error);
      }
    };
    loadCounts();
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="page-layout">
      <Sidebar
        user={user}
        projectCount={projectCount}
        issueCount={issueCount}
        onLogout={handleLogout}
      />
      <div className="page-layout__content">
        <Routes>
          <Route index element={<ProjectDashboard />} />
          <Route path="project/:projectId" element={<ProjectDashboard />} />
          <Route path="create-project" element={<CreateProject />} />
          <Route path="create-issue" element={<CreateIssue />} />
          <Route path="issue/:issueId" element={<IssueDetail />} />
          <Route path="edit-issue/:issueId" element={<EditIssue />} />
        </Routes>
      </div>
    </div>
  );
}