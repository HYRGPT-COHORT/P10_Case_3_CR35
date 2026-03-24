import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import StatusUpdateForm from '../components/StatusUpdateForm';
import { getIssueById, updateIssueById } from '../services/issueService';
import { getIssuesByUserId } from '../services/userService';
import { getProjectById } from '../services/projectService';
import { STATUS_MAP, STATUS_COLORS } from '../constants/statusConstants';
import { PRIORITY_MAP, getPriorityColor } from '../constants/priorityConstants';
import { TYPE_MAP } from '../constants/typeConstants';
import { formatDate } from '../utils/formatters';
import './AssigneeIssueDetail.css';
import './PageStyles.css';

export default function AssigneeIssueDetail() {
  const { issueId } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [projectName, setProjectName] = useState('N/A');
  const [issueCount, setIssueCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const extractIssue = (payload) => {
    if (!payload) return null;
    if (Array.isArray(payload)) return payload[0] || null;
    if (payload.data && !Array.isArray(payload.data)) return payload.data;
    if (payload.issue) return payload.issue;
    return payload;
  };

  const extractIssuesList = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.issues)) return payload.issues;
    if (Array.isArray(payload?.content)) return payload.content;
    return [];
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        const userId = user?.userId || user?.id;

        let issueData = null;
        try {
          const issueRes = await getIssueById(issueId);
          issueData = extractIssue(issueRes);
        } catch {
          issueData = null;
        }

        if (!issueData && userId) {
          const issuesRes = await getIssuesByUserId(userId);
          const assigneeIssues = extractIssuesList(issuesRes?.data ?? issuesRes);
          const matchedIssue = assigneeIssues.find(
            (entry) =>
              String(entry?.id) === String(issueId) ||
              String(entry?.issueId) === String(issueId)
          );

          if (matchedIssue?.id) {
            try {
              const issueRes = await getIssueById(matchedIssue.id);
              issueData = extractIssue(issueRes) || matchedIssue;
            } catch {
              issueData = matchedIssue;
            }
          } else {
            issueData = matchedIssue || null;
          }
        }

        if (!issueData) {
          throw new Error('Issue not found');
        }

        setIssue(issueData);

        // Fetch project name
        if (issueData.projectId) {
          try {
            const projectRes = await getProjectById(issueData.projectId);
            const project = projectRes.data;
            if (project) {
              setProjectName(project.projectName || project.name || 'N/A');
            }
          } catch {
            /* keep default */
          }
        }

        const issuesRes = await getIssuesByUserId(userId);
        const assigneeIssues = extractIssuesList(issuesRes?.data ?? issuesRes);
        setIssueCount(assigneeIssues.length);
      } catch {
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [issueId, user]);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const normalizeStatusForApi = (status) => {
    const value = String(status || '').trim().toUpperCase();
    if (value === 'TO_DO') return 'TODO';
    if (value === 'IN_PROGRESS') return 'DEVELOPMENT';
    return value;
  };

  const buildIssueUpdatePayload = (nextStatus) => {
    const status = normalizeStatusForApi(nextStatus);
    return {
      summary: issue?.summary || '',
      type: issue?.type || '',
      projectId: Number(issue?.projectId),
      description: issue?.description || '',
      priority: issue?.priority || '',
      assigneeId: Number(issue?.assigneeId),
      tags: Array.isArray(issue?.tags) ? issue.tags.join(',') : (issue?.tags || ''),
      storyPoint: Number(issue?.storyPoint),
      sprint: String(issue?.sprint ?? ''),
      status,
      createdById: Number(issue?.createdById),
      createdOn: issue?.createdOn || issue?.createdDate || null,
      dueDate: issue?.dueDate || null,
    };
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      setIsSaving(true);
      setSuccessMessage('');
      setErrorMessage('');
      const payload = buildIssueUpdatePayload(newStatus);
      await updateIssueById(issueId, payload);

      setIssue((prev) => ({ ...prev, status: payload.status }));
      setSuccessMessage('Status updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setErrorMessage('Failed to update status. Please try again.');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="page-layout__body">
          <p className="loading-text">Loading issue...</p>
        </div>
      );
    }

    if (hasError || !issue) {
      return (
        <div className="page-layout__body">
          <div className="empty-state">
            <h3 className="empty-state__title">Issue Not Found</h3>
            <p className="empty-state__text">
              The issue you are looking for does not exist or could not be loaded.
            </p>
            <button
              className="back-btn"
              onClick={() => navigate('/assignee')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      );
    }

    const statusLabel = STATUS_MAP[issue.status] || issue.status;
    const priorityLabel = PRIORITY_MAP[issue.priority] || issue.priority;
    const typeLabel = TYPE_MAP[issue.type] || issue.type;
    const statusColor = STATUS_COLORS[issue.status] || '#6f42c1';
    const priorityColor = getPriorityColor(issue.priority);

    return (
      <div className="page-layout__body">
        {successMessage && (
          <div className="success-banner">{successMessage}</div>
        )}
        {errorMessage && (
          <div className="error-banner">{errorMessage}</div>
        )}

        <div className="assignee-issue-detail">
          <div className="assignee-issue-detail__header">
            <h2 className="assignee-issue-detail__title">{issue.summary}</h2>
            <button
              className="back-btn"
              onClick={() => navigate('/assignee')}
            >
              Back
            </button>
          </div>

          <div className="assignee-issue-detail__badges">
            <span
              className="assignee-issue-detail__badge"
              style={{ backgroundColor: statusColor }}
            >
              {statusLabel}
            </span>
            <span
              className="assignee-issue-detail__badge"
              style={{ backgroundColor: priorityColor }}
            >
              {priorityLabel}
            </span>
            <span
              className="assignee-issue-detail__badge"
              style={{ backgroundColor: '#0366d6' }}
            >
              {typeLabel}
            </span>
          </div>

          <div className="assignee-issue-detail__section">
            <h4 className="assignee-issue-detail__section-title">
              Description
            </h4>
            <p className="assignee-issue-detail__description">
              {issue.description || 'No description provided.'}
            </p>
          </div>

          <div className="assignee-issue-detail__meta">
            <div className="assignee-issue-detail__meta-item">
              <span className="assignee-issue-detail__meta-label">
                Project
              </span>
              <span className="assignee-issue-detail__meta-value">
                {projectName}
              </span>
            </div>
            <div className="assignee-issue-detail__meta-item">
              <span className="assignee-issue-detail__meta-label">
                Story Points
              </span>
              <span className="assignee-issue-detail__meta-value">
                {issue.storyPoint || 'N/A'}
              </span>
            </div>
            <div className="assignee-issue-detail__meta-item">
              <span className="assignee-issue-detail__meta-label">Sprint</span>
              <span className="assignee-issue-detail__meta-value">
                {issue.sprint || 'N/A'}
              </span>
            </div>
            <div className="assignee-issue-detail__meta-item">
              <span className="assignee-issue-detail__meta-label">Tags</span>
              <span className="assignee-issue-detail__meta-value">
                {issue.tags ? (Array.isArray(issue.tags) ? issue.tags.join(', ') : issue.tags) : 'N/A'}
              </span>
            </div>
            <div className="assignee-issue-detail__meta-item">
              <span className="assignee-issue-detail__meta-label">Created</span>
              <span className="assignee-issue-detail__meta-value">
                {issue.createdOn || issue.createdDate ? formatDate(issue.createdOn || issue.createdDate) : 'N/A'}
              </span>
            </div>
            <div className="assignee-issue-detail__meta-item">
              <span className="assignee-issue-detail__meta-label">
                Last Updated
              </span>
              <span className="assignee-issue-detail__meta-value">
                {issue.lastUpdated || issue.updatedOn || issue.updatedDate ? formatDate(issue.lastUpdated || issue.updatedOn || issue.updatedDate) : 'N/A'}
              </span>
            </div>
            <div className="assignee-issue-detail__meta-item">
              <span className="assignee-issue-detail__meta-label">
                Due Date
              </span>
              <span className="assignee-issue-detail__meta-value">
                {issue.dueDate ? formatDate(issue.dueDate) : 'N/A'}
              </span>
            </div>
          </div>

          <div className="assignee-issue-detail__status-section">
            <h4 className="assignee-issue-detail__status-title">
              Update Status
            </h4>
            <StatusUpdateForm
              currentStatus={issue.status}
              isLoading={isSaving}
              onStatusUpdate={handleStatusUpdate}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="page-layout">
      <Sidebar
        user={user}
        assignedCount={issueCount}
        onLogout={handleLogout}
      />
      <div className="page-layout__content">
        <Header title="Issue Detail" isSearchVisible={false} />
        {renderContent()}
      </div>
    </div>
  );
}