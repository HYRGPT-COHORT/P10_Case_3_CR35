import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Header from '../components/Header';
import CreateIssueForm from '../components/CreateIssueForm';
import { createIssue } from '../services/issueService';
import { getAllProjects } from '../services/projectService';
import { getAllUsers } from '../services/userService';
import {
  validateSummary,
  validateDescription,
  validateRequired,
  validateSprint
} from '../utils/validators';
import { validateStoryPoint } from '../utils/mathUtils';
import './PageStyles.css';

export default function CreateIssue() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const userId = user?.userId || user?.id;

        const projRes = await getAllProjects();
        const allProjects = projRes.data || [];
        const userProjects = allProjects.filter(
          (p) =>
            p.projectOwner === userId ||
            p.projectOwnerId === userId ||
            p.ownerId === userId
        );
        setProjects(userProjects);

        const usersRes = await getAllUsers();
        setUsers(usersRes.data || []);
      } catch (error) {
        console.error('Failed to load form data:', error);
      }
    };
    loadData();
  }, [user]);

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
      const userId = user?.userId || user?.id;
      const payload = { ...formData, createdById: userId };
      await createIssue(payload);
      navigate('/owner');
    } catch (e) {
      setErrors({
        general: e.response?.data?.message || 'Failed to create issue'
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Header title="Create Issue" isSearchVisible={false} />
      <div className="page-layout__body">
        <CreateIssueForm
          projects={projects}
          users={users}
          errors={errors}
          isLoading={isSaving}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/owner')}
        />
      </div>
    </>
  );
}