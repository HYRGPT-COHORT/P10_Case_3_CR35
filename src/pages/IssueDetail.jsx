import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getIssueById } from '../services/issueService';
import { getAllUsers } from '../services/userService';
import { getProjectById } from '../services/projectService';
import { STATUS_MAP, STATUS_COLORS } from '../constants/statusConstants';
import { PRIORITY_MAP, getPriorityColor } from '../constants/priorityConstants';
import { TYPE_MAP } from '../constants/typeConstants';
import { formatDate } from '../utils/formatters';
import './IssueDetail.css';
import './PageStyles.css';

export default function IssueDetail() {
  const { issueId } = useParams();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [assigneeName, setAssigneeName] = useState('Unassigned');
  const [projectName, setProjectName] = useState('N/A');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const extractList = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.content)) return payload.content;
    return [];
  };

  const extractItem = (payload) => {
    if (!payload) return null;
    if (payload.data && !Array.isArray(payload.data)) return payload.data;
    return payload;
  };

  useEffect(() => {
    const loadIssue = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        const issueRes = await getIssueById(issueId);
        const issueData = extractItem(issueRes);
        if (!issueData) {
          setHasError(true);
          return;
        }
        setIssue(issueData);

        // Fetch assignee name
        if (issueData.assigneeId) {
          try {
            const usersRes = await getAllUsers();
            const allUsers = extractList(usersRes);
            const assignee = allUsers.find(
              (u) =>
                (u.id || u.userId) === issueData.assigneeId
            );
            if (assignee) {
              setAssigneeName(assignee.name || assignee.username);
            }
          } catch {
            /* keep default */
          }
        }

        // Fetch project name
        if (issueData.projectId) {
          try {
            const projectRes = await getProjectById(issueData.projectId);
            const project = extractItem(projectRes);
            if (project) {
              setProjectName(project.projectName || project.name || 'N/A');
            }
          } catch {
            /* keep default */
          }
        }
      } catch (error) {
        console.error('Error loading issue:', error);
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };
    loadIssue();
  }, [issueId]);

  if (isLoading) {
    return (
      <>
        <Header title="Issue Detail" isSearchVisible={false} />
        <div className="page-layout__body">
          <p className="loading-text">Loading issue...</p>
        </div>
      </>
    );
  }

  if (hasError || !issue) {
    return (
      <>
        <Header title="Issue Detail" isSearchVisible={false} />
        <div className="page-layout__body">
          <div className="empty-state">
            <h3 className="empty-state__title">Issue Not Found</h3>
            <p className="empty-state__text">
              The issue you are looking for does not exist or could not be loaded.
            </p>
            <button className="back-btn" onClick={() => navigate('/owner')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  const statusLabel = STATUS_MAP[issue.status] || issue.status;
  const priorityLabel = PRIORITY_MAP[issue.priority] || issue.priority;
  const typeLabel = TYPE_MAP[issue.type] || issue.type;
  const statusColor = STATUS_COLORS[issue.status] || '#6f42c1';
  const priorityColor = getPriorityColor(issue.priority);

  return (
    <>
      <Header title="Issue Detail" isSearchVisible={false} />
      <div className="page-layout__body">
        <div className="issue-detail">
          <div className="issue-detail__header">
            <h2 className="issue-detail__title">{issue.summary}</h2>
            <div className="issue-detail__actions">
              <button
                className="issue-detail__back-btn"
                onClick={() => navigate('/owner')}
              >
                Back
              </button>
              <button
                className="issue-detail__edit-btn"
                onClick={() =>
                  navigate(`/owner/edit-issue/${issueId}`)
                }
              >
                Edit
              </button>
            </div>
          </div>

          <div className="issue-detail__badges">
            <span
              className="issue-detail__badge issue-detail__badge--status"
              style={{ backgroundColor: statusColor }}
            >
              {statusLabel}
            </span>
            <span
              className="issue-detail__badge issue-detail__badge--priority"
              style={{ backgroundColor: priorityColor }}
            >
              {priorityLabel}
            </span>
            <span className="issue-detail__badge issue-detail__badge--type">
              {typeLabel}
            </span>
          </div>

          <div className="issue-detail__section">
            <h4 className="issue-detail__section-title">Description</h4>
            <p className="issue-detail__description">
              {issue.description || 'No description provided.'}
            </p>
          </div>

          <div className="issue-detail__meta">
            <div className="issue-detail__meta-item">
              <span className="issue-detail__meta-label">Project</span>
              <span className="issue-detail__meta-value">{projectName}</span>
            </div>
            <div className="issue-detail__meta-item">
              <span className="issue-detail__meta-label">Assignee</span>
              <span className="issue-detail__meta-value">{assigneeName}</span>
            </div>
            <div className="issue-detail__meta-item">
              <span className="issue-detail__meta-label">Story Points</span>
              <span className="issue-detail__meta-value">
                {issue.storyPoint || 'N/A'}
              </span>
            </div>
            <div className="issue-detail__meta-item">
              <span className="issue-detail__meta-label">Sprint</span>
              <span className="issue-detail__meta-value">
                {issue.sprint || 'N/A'}
              </span>
            </div>
            <div className="issue-detail__meta-item">
              <span className="issue-detail__meta-label">Tags</span>
              <span className="issue-detail__meta-value">
                {issue.tags ? (Array.isArray(issue.tags) ? issue.tags.join(', ') : issue.tags) : 'N/A'}
              </span>
            </div>
            <div className="issue-detail__meta-item">
              <span className="issue-detail__meta-label">Created</span>
              <span className="issue-detail__meta-value">
                {issue.createdOn || issue.createdDate ? formatDate(issue.createdOn || issue.createdDate) : 'N/A'}
              </span>
            </div>
            <div className="issue-detail__meta-item">
              <span className="issue-detail__meta-label">Last Updated</span>
              <span className="issue-detail__meta-value">
                {issue.lastUpdated || issue.updatedOn || issue.updatedDate ? formatDate(issue.lastUpdated || issue.updatedOn || issue.updatedDate) : 'N/A'}
              </span>
            </div>
            {issue.dueDate && (
              <div className="issue-detail__meta-item">
                <span className="issue-detail__meta-label">Due Date</span>
                <span className="issue-detail__meta-value">
                  {formatDate(issue.dueDate)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}