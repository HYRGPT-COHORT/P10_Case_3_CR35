import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Header from '../components/Header';
import IssueBoard from '../components/IssueBoard';
import { getAllProjects } from '../services/projectService';
import { getIssuesByProjectId } from '../services/issueService';
import { getAllUsers } from '../services/userService';
import { filterBySearch } from '../utils/searchUtils';
import { formatDate } from '../utils/formatters';
import './ProjectDashboard.css';

export default function ProjectDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { projectId: routeProjectId } = useParams();

  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const extractList = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.issues)) return payload.issues;
    if (Array.isArray(payload?.content)) return payload.content;
    return [];
  };

  const getUserNameWithId = useCallback((assigneeId) => {
    if (!assigneeId) return "Unassigned";
    const normalizedAssigneeId = Number(assigneeId);
    const foundUser = users.find(
      (u) => Number(u.userId ?? u.id) === normalizedAssigneeId
    );
    return foundUser ? `${foundUser.name || foundUser.username || 'User'} - ${assigneeId}` : "Unassigned";
  }, [users]);

  const fetchProjects = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      setHasError(false);
      const userId = user?.userId || user?.id;

      const projectsRes = await getAllProjects();
      const allProjects = extractList(projectsRes);
      const userProjects = allProjects.filter(
        (p) =>
          p.projectOwner === userId ||
          p.projectOwnerId === userId ||
          p.ownerId === userId
      );
      setProjects(userProjects);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Load users on mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const usersRes = await getAllUsers();
        setUsers(extractList(usersRes));
      } catch (error) {
        console.error('Failed to load users:', error);
      }
    };
    loadUsers();
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);


  useEffect(() => {
    if (routeProjectId) {
      setSelectedProjectId(routeProjectId);
    }
  }, [routeProjectId]);

  useEffect(() => {
    if (!selectedProjectId) {
      setIssues([]);
      return;
    }

    const loadIssues = async () => {
      setIsLoading(true);
      try {
        const res = await getIssuesByProjectId(selectedProjectId);
        const issuesData = extractList(res);
        
        const enrichedIssues = issuesData.map(issue => ({
          ...issue,
          assigneeName: issue.assigneeId ? getUserNameWithId(issue.assigneeId) : "Unassigned"
        }));
        setIssues(enrichedIssues);
      } catch {
        setIssues([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadIssues();
  }, [selectedProjectId, users, getUserNameWithId]);

  const handleProjectChange = (e) => {
    const id = e.target.value;
    setSelectedProjectId(id);
    if (id) {
      navigate(`/owner/project/${id}`);
    } else {
      navigate('/owner');
    }
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
  };

  const handleIssueClick = (issueId) => {
    return `/owner/issue/${issueId}`;
  };

  // Get unique assignees from current issues
  const assignees = Array.from(
    new Map(
      issues
        .filter((issue) => issue.assigneeId)
        .map((issue) => [
          issue.assigneeId,
          { id: issue.assigneeId, name: getUserNameWithId(issue.assigneeId) }
        ])
    ).values()
  );

  const filteredIssues = issues.filter((issue) => {
    const isSearchMatch =
      !searchTerm ||
      filterBySearch([issue], searchTerm, ['summary', 'description']).length >
        0;
    const isAssigneeMatch =
      !filterAssignee || issue.assigneeId === Number(filterAssignee);
    const isPriorityMatch =
      !filterPriority || String(issue.priority) === filterPriority;
    return isSearchMatch && isAssigneeMatch && isPriorityMatch;
  });

  if (isLoading) {
    return (
      <>
        <Header title="Project Dashboard" />
        <div className="page-layout__body">
          <p className="loading-text">Loading projects...</p>
        </div>
      </>
    );
  }

  if (hasError) {
    return (
      <>
        <Header title="Project Dashboard" />
        <div className="page-layout__body">
          <p className="error-text">Failed to load projects. Please try again.</p>
        </div>
      </>
    );
  }

  const hasProjects = projects.length > 0;
  const selectedProject = projects.find(
    p => String(p.id || p.projectId) === String(selectedProjectId)
  );

  return (
    <>
      <Header
        title="Project Dashboard"
        isSearchVisible={hasProjects}
        searchValue={searchTerm}
        onSearchChange={handleSearchChange}
      />
      <div className="page-layout__body">
          {!hasProjects ? (
          <div className="empty-state">
            <h3 className="empty-state__title">No Projects Found</h3>
            <p className="empty-state__text">
              Create your first project to get started.
            </p>
          </div>
        ) : (
          <>
            <div className="project-dashboard__filter-row" style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', flexWrap: 'nowrap' }}>
              <div className="project-dashboard__filter-group">
                <label className="project-dashboard__filter-label">Project</label>
                <select
                  className="project-dashboard__filter-select"
                  value={selectedProjectId}
                  onChange={handleProjectChange}
                >
                  <option value="">Select Project</option>
                  {projects.map((project) => {
                    const pid = project.id || project.projectId;
                    return (
                      <option key={pid} value={pid}>
                        {project.projectName || project.name}
                      </option>
                    );
                  })}
                </select>
              </div>

              {selectedProject && (
                <div className="project-dashboard__project-info">
                  <span className="project-dashboard__info-item">
                    <strong>Owner:</strong> {selectedProject.projectOwner || selectedProject.projectOwnerId || selectedProject.ownerId}
                  </span>
                  <span className="project-dashboard__info-item">
                    <strong>Start:</strong> {selectedProject.startDate ? formatDate(selectedProject.startDate) : 'N/A'}
                  </span>
                  <span className="project-dashboard__info-item">
                    <strong>End:</strong> {selectedProject.endDate ? formatDate(selectedProject.endDate) : 'N/A'}
                  </span>
                </div>
              )}

              <div className="project-dashboard__filter-group">
                <label className="project-dashboard__filter-label">Filter by Assignee</label>
                <select
                  className="project-dashboard__filter-select"
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                >
                  <option value="">All Assignees</option>
                  {assignees.map((assignee) => (
                    <option key={assignee.id} value={assignee.id}>
                      {assignee.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="project-dashboard__filter-group">
                <label className="project-dashboard__filter-label">Filter by Priority</label>
                <select
                  className="project-dashboard__filter-select"
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <option value="">All Priorities</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>

            {!selectedProjectId ? (
              <div className="empty-state">
                <h3 className="empty-state__title">Select a Project</h3>
                <p className="empty-state__text">
                  Please select a project you want to view from the dropdown above.
                </p>
              </div>
            ) : (
              <IssueBoard
                issues={filteredIssues}
                getIssuePath={handleIssueClick}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}