import { useNavigate } from 'react-router-dom';
import { PRIORITY_MAP, getPriorityColor } from '../constants/priorityConstants';
import { formatDate } from '../utils/formatters';
import './IssueCard.css';

export default function IssueCard({ issue, onClickPath }) {
  const navigate = useNavigate();
  const priorityText = PRIORITY_MAP[issue.priority] || issue.priority;

  const handleClick = () => {
    if (onClickPath) {
      navigate(onClickPath);
    }
  };

  return (
    <div
      className={`issue-card ${onClickPath ? 'issue-card--clickable' : ''}`}
      onClick={handleClick}
    >
      <div className="issue-card__summary">{issue.summary}</div>

      {issue.description && (
        <div className="issue-card__description">{issue.description}</div>
      )}

      <div className="issue-card__priority">
        <span
          className="issue-card__priority-badge"
          style={{ backgroundColor: getPriorityColor(issue.priority) }}
        >
          {priorityText}
        </span>
      </div>

      {(issue.assigneeName || issue.assignee) && (
        <div className="issue-card__assignee">
          {issue.assigneeImage ? (
            <img
              src={issue.assigneeImage}
              alt={issue.assigneeName || issue.assignee}
              className="issue-card__assignee-avatar"
            />
          ) : (
            <div className="issue-card__assignee-initial">
              {(issue.assigneeName || issue.assignee)
                ?.charAt(0)
                ?.toUpperCase()}
            </div>
          )}
          <span className="issue-card__assignee-name">
            {issue.assigneeName || issue.assignee}
          </span>
        </div>
      )}

      {issue.createdOn && (
        <div className="issue-card__date">
          Created: {formatDate(issue.createdOn)}
        </div>
      )}
    </div>
  );
}