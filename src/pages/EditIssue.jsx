import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import EditIssueForm from '../components/EditIssueForm';
import { getIssueById, updateIssueById } from '../services/issueService';
import { getAllProjects } from '../services/projectService';
import { getAllUsers } from '../services/userService';
import useAuth from '../hooks/useAuth';
import {
  validateSummary,
  validateDescription,
  validateRequired,
  validateSprint
} from '../utils/validators';
import { validateStoryPoint } from '../utils/mathUtils';
import './PageStyles.css';

export default function EditIssue() {
  const { issueId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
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

  const normalizeId = (value) => String(value ?? '');

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        const userId = user?.userId || user?.id;

        const [issueRes, projRes, usersRes] = await Promise.all([
          getIssueById(issueId),
          getAllProjects(),
          getAllUsers()
        ]);

        const issueData = extractItem(issueRes);
        if (!issueData) {
          setHasError(true);
          return;
        }
        setIssue(issueData);

        const allProjects = extractList(projRes);
        const userProjects = allProjects.filter(
          (p) =>
            normalizeId(p.projectOwner) === normalizeId(userId) ||
            normalizeId(p.projectOwnerId) === normalizeId(userId) ||
            normalizeId(p.ownerId) === normalizeId(userId)
        );
        setProjects(userProjects);
        setUsers(extractList(usersRes));
      } catch {
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [issueId, user]);

  const handleSubmit = async (formData) => {
    const newErrors = {};

    const summaryCheck = validateSummary(formData.summary);
    if (!summaryCheck.valid) newErrors.summary = summaryCheck.message;

    const descCheck = validateDescription(formData.description);
    if (!descCheck.valid) newErrors.description = descCheck.message;

    if (!validateRequired(formData.projectId))
      newErrors.projectId = 'Project is required';
    if (!validateRequired(formData.type))
      newErrors.type = 'Type is required';
    if (!validateRequired(formData.priority))
      newErrors.priority = 'Priority is required';
    if (!validateRequired(formData.status))
      newErrors.status = 'Status is required';

    if (formData.storyPoint) {
      const spCheck = validateStoryPoint(formData.storyPoint);
      if (!spCheck.valid) newErrors.storyPoint = spCheck.message;
    }

    if (formData.sprint) {
      const sprintCheck = validateSprint(formData.sprint);
      if (!sprintCheck.valid) newErrors.sprint = sprintCheck.message;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsSaving(true);
      setErrors({});
      await updateIssueById(issueId, formData);
      
      // Small delay to ensure backend completes
      await new Promise(resolve => setTimeout(resolve, 500));
      
      navigate(`/owner/issue/${issueId}`, { replace: true });
    } catch (e) {
      console.error('Update failed:', e);
      setErrors({
        general: e.response?.data?.message || 'Failed to update issue'
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header title="Edit Issue" isSearchVisible={false} />
        <div className="page-layout__body">
          <p className="loading-text">Loading issue...</p>
        </div>
      </>
    );
  }

  if (hasError || !issue) {
    return (
      <>
        <Header title="Edit Issue" isSearchVisible={false} />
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

  return (
    <>
      <Header title="Edit Issue" isSearchVisible={false} />
      <div className="page-layout__body">
        <EditIssueForm
          issue={issue}
          projects={projects}
          users={users}
          errors={errors}
          isLoading={isSaving}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/owner/issue/${issueId}`)}
        />
      </div>
    </>
  );
}