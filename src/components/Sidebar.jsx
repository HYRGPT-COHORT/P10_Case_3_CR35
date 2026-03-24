import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

export default function Sidebar({
  user,
  assignedCount = 0,
  projectCount = 0,
  issueCount = 0,
  onLogout = () => {}
}) {
  const location = useLocation();

  const isValidUrl = (string) => {
    try {
      const url = new URL(string);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const hasValidProfileImage =
    user?.profileImage && 
    user.profileImage.trim() !== '' && 
    isValidUrl(user.profileImage);
    
  // const fallbackImage = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || 'User')}`;
  const fallbackImage = `https://api.dicebear.com/7.x/initials/svg?seed=AC`;
  const profileImage = hasValidProfileImage ? user.profileImage : fallbackImage;

  const isProjectOwner = user?.role === 'PROJECT_OWNER';

  const handleImageError = (e) => {
    e.target.src = fallbackImage;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__profile">
        <img
          src={profileImage}
          alt="Profile"
          className="sidebar__avatar"
          onError={handleImageError}
        />
        <div className="sidebar__user-info">
          <div className="sidebar__user-name">{user?.name || 'User'}</div>
          <div className="sidebar__user-email">{user?.email || '-'}</div>
        </div>
      </div>

      {isProjectOwner ? (
        <div className="sidebar__stats">
          <div className="sidebar__stat-card">
            <div className="sidebar__stat-label">Projects</div>
            <div className="sidebar__stat-value">{projectCount}</div>
          </div>
          <div className="sidebar__stat-card">
            <div className="sidebar__stat-label">Issues</div>
            <div className="sidebar__stat-value">{issueCount}</div>
          </div>
        </div>
      ) : (
        <div className="sidebar__stats">
          <div className="sidebar__stat-card">
            <div className="sidebar__stat-label">Issues assigned</div>
            <div className="sidebar__stat-value">{assignedCount}</div>
          </div>
        </div>
      )}

      {isProjectOwner && (
        <nav className="sidebar__nav">
          <Link
            to="/owner"
            className={`nav-item ${
              location.pathname === '/owner' ||
              location.pathname.startsWith('/owner/project')
                ? 'active'
                : ''
            }`}
          >
            📋 Dashboard
          </Link>
          <Link
            to="/owner/create-project"
            className={`nav-item ${
              location.pathname === '/owner/create-project'
                ? 'active'
                : ''
            }`}
          >
            ➕ Create Project
          </Link>
          <Link
            to="/owner/create-issue"
            className={`nav-item ${
              location.pathname === '/owner/create-issue'
                ? 'active'
                : ''
            }`}
          >
            🐞 Create Issue
          </Link>
        </nav>
      )}

      {!isProjectOwner && (
        <nav className="sidebar__nav">
          <Link
            to="/assignee"
            className={`nav-item ${
              location.pathname === '/assignee' ||
              location.pathname.startsWith('/assignee/')
                ? 'active'
                : ''
            }`}
          >
            📋 Dashboard
          </Link>
        </nav>
      )}

      <div className="sidebar__footer">
        <button
          type="button"
          className="logout-btn"
          onClick={onLogout}
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}