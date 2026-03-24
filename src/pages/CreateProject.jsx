import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Header from '../components/Header';
import CreateProjectForm from '../components/CreateProjectForm';
import { createProject } from '../services/projectService';
import {
  validateProjectName,
  validateDescription
} from '../utils/validators';
import './PageStyles.css';

export default function CreateProject() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (formData) => {
    const newErrors = {};

    const nameCheck = validateProjectName(formData.projectName);
    if (!nameCheck.valid) newErrors.projectName = nameCheck.message;

    const descCheck = validateDescription(formData.projectDescription);
    if (!descCheck.valid) newErrors.projectDescription = descCheck.message;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsSaving(true);
      setErrors({});
      const userId = user?.userId || user?.id;
      const payload = { ...formData, projectOwner: userId };
      await createProject(payload);
      navigate('/owner');
    } catch (e) {
      setErrors({ general: e.response?.data?.message || 'Failed to create project' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Header title="Create Project" isSearchVisible={false} />
      <div className="page-layout__body">
        <CreateProjectForm
          errors={errors}
          isLoading={isSaving}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/owner')}
        />
      </div>
    </>
  );
}