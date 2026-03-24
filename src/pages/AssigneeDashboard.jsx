import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { apiGetIssuesByAssignee } from "../api/issues";
import "./AssigneeDashboard.css";

const STATUSES = ["TO_DO", "DEVELOPMENT", "TESTING", "COMPLETED"];

// Status mapping from API number codes to display strings
const STATUS_MAP = {
  "1": "TO_DO",
  "2": "DEVELOPMENT",
  "3": "TESTING",
  "4": "COMPLETED",
  "TODO": "TO_DO",
  "IN_PROGRESS": "DEVELOPMENT",
  "TO_DO": "TO_DO",
  "DEVELOPMENT": "DEVELOPMENT",
  "TESTING": "TESTING",
  "COMPLETED": "COMPLETED",
};

// Helper function to normalize status
function normalizeStatus(status) {
  if (!status) return "TO_DO";
  const normalizedInput = String(status).trim().toUpperCase().replace(/\s+/g, "_");
  const normalized = STATUS_MAP[status] || STATUS_MAP[String(status)] || STATUS_MAP[normalizedInput];
  return normalized || "TO_DO";
}

function getAssigneeId(currentUser) {
  if (!currentUser) return null;
  return (
    currentUser.id ??
    currentUser.userId ??
    currentUser.user?.id ??
    currentUser.user?.userId ??
    null
  );
}

function normalizeIssuesResponse(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.issues)) return payload.issues;
  if (Array.isArray(payload?.content)) return payload.content;
  return [];
}

export default function AssigneeDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [searchText, setSearchText] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Route protection
  useEffect(() => {
    if (!user) navigate("/", { replace: true });
    else if (user.role !== "ASSIGNEE") navigate("/owner", { replace: true });
  }, [user, navigate]);

  // Load issues assigned to this user
  useEffect(() => {
    const assigneeId = getAssigneeId(user);
    if (!assigneeId) return;

    setErr("");
    setLoading(true);

    apiGetIssuesByAssignee(assigneeId)
      .then((data) => {
        setIssues(normalizeIssuesResponse(data));
      })
      .catch((e) => {
        setErr(e.message || "Failed to load issues");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  // Get unique priorities
  const priorities = useMemo(() => {
    const list = new Set();
    issues.forEach((i) => {
      if (i.priority) list.add(i.priority);
    });
    return Array.from(list).sort();
  }, [issues]);

  // Filter issues
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchSearch =
        searchText === "" ||
        (issue.summary || "").toLowerCase().includes(searchText.toLowerCase()) ||
        (issue.title || "").toLowerCase().includes(searchText.toLowerCase()) ||
        (issue.description || "").toLowerCase().includes(searchText.toLowerCase());

      const matchPriority = priorityFilter === "All" || issue.priority === priorityFilter;

      return matchSearch && matchPriority;
    });
  }, [issues, searchText, priorityFilter]);

  // Group filtered issues by status
  const issuesByStatus = useMemo(() => {
    const map = Object.fromEntries(STATUSES.map((s) => [s, []]));
    for (const issue of filteredIssues) {
      const normalizedStatus = normalizeStatus(issue.status);
      (map[normalizedStatus] ||= []).push(issue);
    }
    console.log("Issues by status:", map);
    return map;
  }, [filteredIssues]);

  if (!user) return null;

  return (
    <div className="assignee-dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-content">
          <div className="user-profile">
            {user.profileImageUrl && (
              <img src={user.profileImageUrl} alt={user.name} className="profile-avatar" />
            )}
            <div className="user-info">
              <h3>{user.name}</h3>
              <p>{user.email}</p>
            </div>
          </div>

          <div className="stats">
            <div className="stat-item">
              <span className="stat-number">{issues.length}</span>
              <span className="stat-label">Issues Assigned</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{filteredIssues.length}</span>
              <span className="stat-label">Filtered Results</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <button
              className="nav-item active"
              onClick={() => navigate("/assignee", { replace: true })}
            >
              📋 My Issues
            </button>
          </nav>

          <button
            className="logout-btn"
            onClick={() => {
              logout();
              navigate("/", { replace: true });
            }}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content">
        <div className="dashboard-header">
          <h1>Assignee Dashboard</h1>
        </div>

        {err && <div className="error-banner">{err}</div>}
        {loading && <div className="loading-banner">Loading your assigned issues...</div>}

        {!loading && issues.length > 0 && (
          <>
            {/* Search & Filters */}
            <div className="search-filter-section">
              <input
                type="text"
                placeholder="Search issue by summary or description"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="search-input"
              />

              <div className="filters">
                <div className="filter-group">
                  <label>Filter by Priority</label>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                  >
                    <option value="All">All</option>
                    {priorities.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Kanban Board */}
            <div className="kanban-board">
              {STATUSES.map((status) => (
                <div key={status} className="kanban-column">
                  <div className={`column-header ${status.toLowerCase()}`}>
                    <span className={`status-badge ${status.toLowerCase()}`}></span>
                    <h3>{status.replace(/_/g, " ")}</h3>
                    <span className="issue-count">{issuesByStatus[status]?.length || 0}</span>
                  </div>

                  <div className="column-issues">
                    {(issuesByStatus[status] || []).length === 0 ? (
                      <div className="no-issues">No issues</div>
                    ) : (
                      (issuesByStatus[status] || []).map((issue) => {
                          const issueIdentifier = issue.id ?? issue.issueId;
                          const issueDisplayId = issue.issueId ?? issue.id;
                          return (
                        <div
                          key={issueIdentifier}
                          className="issue-card"
                          onClick={() => navigate(`/assignee/issue/${issueIdentifier}`, { replace: true })}
                          style={{ cursor: "pointer" }}
                        >
                          <div className="issue-header">
                            <span className="issue-id">ID: {issueDisplayId}</span>
                            {issue.createdDate && (
                              <span className="issue-date">
                                {new Date(issue.createdDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <h4 className="issue-title">{issue.summary || issue.title}</h4>
                          {issue.description && (
                            <p className="issue-description">{issue.description}</p>
                          )}
                          <div className="issue-footer">
                            <div className="project-name">
                              {issue.projectName || issue.projectId || "N/A"}
                            </div>
                            {issue.priority && (
                              <span className="priority-badge">{issue.priority}</span>
                            )}
                          </div>
                        </div>
                          );
                        })
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && issues.length === 0 && (
          <div className="empty-state">
            <p>No issues assigned to you yet. Check back later!</p>
          </div>
        )}
      </main>
    </div>
  );
}
