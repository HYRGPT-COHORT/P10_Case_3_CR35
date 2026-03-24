import { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import { getAllProjects } from '../services/projectService';
import { getAllUsers } from '../services/userService';
import { validateSummary, validateDescription, validateRequired, validateSprint } from '../utils/validators';
import { validateStoryPoint } from '../utils/mathUtils';
import { getTodayDate } from '../utils/formatters';
import { PRIORITY_OPTIONS } from '../constants/priorityConstants';
import { TYPE_OPTIONS } from '../constants/typeConstants';
import './FormStyles.css';

export default function CreateIssueForm({
  onSubmit,
  isLoading = false,
  error = ''
}) {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [formData, setFormData] = useState({
    summary: '',
    type: '',
    projectId: '',
    description: '',
    priority: '',
    assigneeId: '',
    tags: '',
    storyPoint: '',
    sprint: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const [projectsRes, usersRes] = await Promise.all([
          getAllProjects(),
          getAllUsers()
        ]);
        if (projectsRes.status === 200) {
          const allProjects = projectsRes.data || [];
          const userId = user?.userId || user?.id;
          const ownerProjects = allProjects.filter(
            (p) =>
              p.projectOwner === userId ||
              p.projectOwnerId === userId ||
              p.ownerId === userId
          );
          setProjects(ownerProjects);
        }
        if (usersRes.status === 200) {
          setUsers(usersRes.data || []);
        }
      } catch (err) {
        console.error('Failed to load form data:', err);
      }
    };
    loadData();
  }, [user]);

  useEffect(() => {
    if (touched.summary) validateField('summary', formData.summary);
  }, [formData.summary, touched]);

  useEffect(() => {
    if (touched.storyPoint) validateField('storyPoint', formData.storyPoint);
  }, [formData.storyPoint, touched]);

  useEffect(() => {
    if (touched.sprint) validateField('sprint', formData.sprint);
  }, [formData.sprint, touched]);

  const validateField = (field, value) => {
    let validation = { valid: true, message: '' };

    switch (field) {
      case 'summary':
        validation = validateSummary(value);
        break;
      case 'type':
        validation = validateRequired(value, 'Type');
        break;
      case 'projectId':
        validation = validateRequired(value, 'Project');
        break;
      case 'priority':
        validation = validateRequired(value, 'Priority');
        break;
      case 'assigneeId':
        validation = validateRequired(value, 'Assignee');
        break;
      case 'description':
        validation = validateDescription(value);
        break;
      case 'storyPoint':
        validation = validateStoryPoint(value);
        break;
      case 'sprint':
        validation = validateSprint(value);
        break;
      default:
        break;
    }

    setErrors((prev) => ({
      ...prev,
      [field]: validation.valid ? '' : validation.message
    }));
    return validation.valid;
  };

  const validateForm = () => {
    const fields = [
      'summary',
      'type',
      'projectId',
      'priority',
      'assigneeId',
      'storyPoint',
      'sprint'
    ];
    let isValid = true;
    fields.forEach((field) => {
      if (!validateField(field, formData[field])) isValid = false;
    });
    if (formData.description) validateField('description', formData.description);
    return isValid;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);

    if (validateForm()) {
      const creatorId =
        user?.userId !== undefined
          ? Number(user.userId)
          : user?.id !== undefined
            ? Number(user.id)
            : null;
      if (!creatorId) {
        setErrors((prev) => ({
          ...prev,
          general: 'Invalid or missing user ID. Please re-login.'
        }));
        return;
      }

      const today = getTodayDate();
      const issueData = {
        summary: formData.summary,
        description: formData.description || 'No description',
        projectId: Number(formData.projectId),
        assigneeId: Number(formData.assigneeId),
        createdById: creatorId,
        createdOn: today,
        lastUpdated: today,
        sprint: String(formData.sprint),
        storyPoint: Number(formData.storyPoint),
        tags: formData.tags || '',
        priority: formData.priority,
        status: 'TODO',
        type: formData.type
      };
      onSubmit(issueData);
    }
  };

  const handleReset = () => {
    setFormData({
      summary: '',
      type: '',
      projectId: '',
      description: '',
      priority: '',
      assigneeId: '',
      tags: '',
      storyPoint: '',
      sprint: ''
    });
    setErrors({});
    setTouched({});
  };

  const isFormValid =
    Object.values(errors).every((err) => !err) &&
    formData.summary &&
    formData.type &&
    formData.projectId &&
    formData.priority &&
    formData.assigneeId &&
    formData.storyPoint &&
    formData.sprint;

  const assignees = users.filter((u) => u.role === 'ASSIGNEE');

  return (
    <div className="form-container form-container--wide">
      <h2 className="form-container__title">Create New Issue</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="form-field__label">
            Summary <span className="form-field__required">*</span>
          </label>
          <input
            type="text"
            className={`form-field__input ${
              touched.summary && errors.summary
                ? 'form-field__input--error'
                : ''
            }`}
            value={formData.summary}
            onChange={(e) => handleChange('summary', e.target.value)}
            onBlur={() => handleBlur('summary')}
            placeholder="Enter issue summary"
            required
            maxLength={150}
          />
          {touched.summary && errors.summary && (
            <div className="form-field__error">{errors.summary}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Type <span className="form-field__required">*</span>
          </label>
          <select
            className={`form-field__select ${
              touched.type && errors.type ? 'form-field__select--error' : ''
            }`}
            value={formData.type}
            onChange={(e) => handleChange('type', e.target.value)}
            required
          >
            <option value="">Select Type</option>
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {touched.type && errors.type && (
            <div className="form-field__error">{errors.type}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Project <span className="form-field__required">*</span>
          </label>
          <select
            className={`form-field__select ${
              touched.projectId && errors.projectId
                ? 'form-field__select--error'
                : ''
            }`}
            value={formData.projectId}
            onChange={(e) => handleChange('projectId', e.target.value)}
            required
          >
            <option value="">Select Project</option>
            {projects.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.projectName}
              </option>
            ))}
          </select>
          {touched.projectId && errors.projectId && (
            <div className="form-field__error">{errors.projectId}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">Description</label>
          <textarea
            className={`form-field__textarea ${
              touched.description && errors.description
                ? 'form-field__textarea--error'
                : ''
            }`}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            onBlur={() => handleBlur('description')}
            placeholder="Enter issue description (optional)"
            maxLength={500}
          />
          {touched.description && errors.description && (
            <div className="form-field__error">{errors.description}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Priority <span className="form-field__required">*</span>
          </label>
          <select
            className={`form-field__select ${
              touched.priority && errors.priority
                ? 'form-field__select--error'
                : ''
            }`}
            value={formData.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            required
          >
            <option value="">Select Priority</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {touched.priority && errors.priority && (
            <div className="form-field__error">{errors.priority}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Assignee <span className="form-field__required">*</span>
          </label>
          <select
            className={`form-field__select ${
              touched.assigneeId && errors.assigneeId
                ? 'form-field__select--error'
                : ''
            }`}
            value={formData.assigneeId}
            onChange={(e) => handleChange('assigneeId', e.target.value)}
            required
          >
            <option value="">Select Assignee</option>
            {assignees.map((u) => (
              <option key={u.userId || u.id} value={String(u.userId || u.id)}>
                {u.name} - {u.userId || u.id}
              </option>
            ))}
          </select>
          {touched.assigneeId && errors.assigneeId && (
            <div className="form-field__error">{errors.assigneeId}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">Tags</label>
          <input
            type="text"
            className="form-field__input"
            value={formData.tags}
            onChange={(e) => handleChange('tags', e.target.value)}
            placeholder="Enter tags (optional)"
            maxLength={100}
          />
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Story Point{' '}
            <span className="form-field__required">*</span>
          </label>
          <input
            type="number"
            className={`form-field__input ${
              touched.storyPoint && errors.storyPoint
                ? 'form-field__input--error'
                : ''
            }`}
            value={formData.storyPoint}
            onChange={(e) => handleChange('storyPoint', e.target.value)}
            onBlur={() => handleBlur('storyPoint')}
            placeholder="Enter story point "
            required
          />
          {touched.storyPoint && errors.storyPoint && (
            <div className="form-field__error">{errors.storyPoint}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Sprint <span className="form-field__required">*</span>
          </label>
          <input
            type="number"
            className={`form-field__input ${
              touched.sprint && errors.sprint
                ? 'form-field__input--error'
                : ''
            }`}
            value={formData.sprint}
            onChange={(e) => handleChange('sprint', e.target.value)}
            onBlur={() => handleBlur('sprint')}
            placeholder="Enter sprint number"
            required
          />
          {touched.sprint && errors.sprint && (
            <div className="form-field__error">{errors.sprint}</div>
          )}
        </div>

        {error && <div className="form-error-banner">{error}</div>}

        <div className="form-actions">
          <button
            type="submit"
            className="form-actions__btn form-actions__btn--primary"
            disabled={isLoading || !isFormValid}
          >
            {isLoading ? 'Creating...' : 'Create Issue'}
          </button>
          <button
            type="button"
            className="form-actions__btn form-actions__btn--secondary"
            onClick={handleReset}
            disabled={isLoading}
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}