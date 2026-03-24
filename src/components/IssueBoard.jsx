import IssueCard from './IssueCard';
import { STATUS_MAP, STATUS_GROUPS, STATUS_COLORS } from '../constants/statusConstants';
import './IssueBoard.css';

export default function IssueBoard({ issues = [], getIssuePath }) {
  const normalizeIssueStatus = (status) => {
    if (status == null) return 'TO-DO';

    const raw = String(status).trim();
    const upper = raw.toUpperCase().replace(/\s+/g, '_');

    if (STATUS_MAP[raw]) return STATUS_MAP[raw];
    if (STATUS_MAP[upper]) return STATUS_MAP[upper];

    if (raw === 'TO-DO' || upper === 'TO_DO' || upper === 'TODO' || upper === '1') {
      return 'TO-DO';
    }
    if (raw === 'Development' || upper === 'DEVELOPMENT' || upper === 'IN_PROGRESS' || upper === '2') {
      return 'Development';
    }
    if (raw === 'Testing' || upper === 'TESTING' || upper === '3') {
      return 'Testing';
    }
    if (raw === 'Completed' || upper === 'COMPLETED' || upper === '4') {
      return 'Completed';
    }

    return raw;
  };

  const getIssuesByStatus = (status) => {
    return issues.filter((issue) => {
      const issueStatus = normalizeIssueStatus(issue.status);
      return issueStatus === status;
    });
  };

  return (
    <div className="issue-board">
      {STATUS_GROUPS.map((status) => {
        const statusIssues = getIssuesByStatus(status);
        return (
          <div key={status} className="issue-board__column">
            <div
              className="issue-board__column-header"
              style={{ backgroundColor: STATUS_COLORS[status] || '#6a737d' }}
            >
              <span>{status}</span>
              <span className="issue-board__column-count">
                {statusIssues.length}
              </span>
            </div>

            <div className="issue-board__column-body">
              {statusIssues.length === 0 ? (
                <div className="issue-board__empty">No issues</div>
              ) : (
                statusIssues.map((issue) => (
                  <IssueCard
                    key={issue.id || issue.issueId}
                    issue={issue}
                    onClickPath={
                      getIssuePath ? getIssuePath(issue.id || issue.issueId) : null
                    }
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}