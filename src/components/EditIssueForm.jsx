import { useState, useEffect } from 'react';
import { getAllProjects } from '../services/projectService';
import { getAllUsers } from '../services/userService';
import { validateSummary, validateDescription, validateRequired, validateSprint } from '../utils/validators';
import { validateStoryPoint } from '../utils/mathUtils';
import { getTodayDate } from '../utils/formatters';
import { PRIORITY_OPTIONS } from '../constants/priorityConstants';
import { TYPE_OPTIONS } from '../constants/typeConstants';
import { STATUS_OPTIONS } from '../constants/statusConstants';
import './FormStyles.css';

export default function EditIssueForm({
  issue,
  onSubmit,
  isLoading = false,
  error = ''
}) {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [formData, setFormData] = useState({
    summary: issue.summary || '',
    type: String(issue.type) || '',
    projectId: String(issue.projectId) || '',
    description: issue.description || '',
    priority: String(issue.priority) || '',
    assigneeId: String(issue.assigneeId) || '',
    tags: issue.tags || '',
    storyPoint: String(issue.storyPoint) || '',
    sprint: String(issue.sprint) || '',
    status: String(issue.status) || ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});


  const projectName = projects.find(
    p => (p.id || p.projectId) === issue.projectId
  )?.projectName || projects.find(
    p => (p.id || p.projectId) === issue.projectId
  )?.name || 'Unknown Project';

  useEffect(() => {
    const loadData = async () => {
      try {
        const [projectsRes, usersRes] = await Promise.all([
          getAllProjects(),
          getAllUsers()
        ]);
        if (projectsRes.status === 200) setProjects(projectsRes.data || []);
        if (usersRes.status === 200) setUsers(usersRes.data || []);
      } catch (err) {
        console.error('Failed to load form data:', err);
      }
    };
    loadData();
  }, []);

 
  useEffect(() => {
    if (issue) {
      setFormData({
        summary: issue.summary || '',
        type: String(issue.type) || '',
        projectId: String(issue.projectId) || '',
        description: issue.description || '',
        priority: String(issue.priority) || '',
        assigneeId: String(issue.assigneeId) || '',
        tags: issue.tags || '',
        storyPoint: String(issue.storyPoint) || '',
        sprint: String(issue.sprint) || '',
        status: String(issue.status) || ''
      });
    }
  }, [issue]);

  const validateField = (field, value) => {
    let validation = { valid: true, message: '' };

    switch (field) {
      case 'summary':
        validation = validateSummary(value);
        break;
      case 'type':
        validation = validateRequired(value, 'Type');
        break;
      case 'priority':
        validation = validateRequired(value, 'Priority');
        break;
      case 'assigneeId':
        validation = validateRequired(value, 'Assignee');
        break;
      case 'status':
        validation = validateRequired(value, 'Status');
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
      'priority',
      'assigneeId',
      'status',
      'storyPoint',
      'sprint'
    ];
    let isValid = true;
    fields.forEach((field) => {
      if (!validateField(field, formData[field])) isValid = false;
    });
    return isValid;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, value);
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
      const today = getTodayDate();
      const updatedIssue = {
        id: issue.id,
        summary: formData.summary,
        description: formData.description || 'No description',
        projectId: Number(formData.projectId),
        assigneeId: Number(formData.assigneeId),
        lastUpdated: today,
        sprint: String(formData.sprint),
        storyPoint: Number(formData.storyPoint),
        tags: formData.tags || '',
        priority: formData.priority,
        status: formData.status,
        type: formData.type,
        createdById: issue.createdById,
        createdOn: issue.createdOn
      };
      onSubmit(updatedIssue);
    }
  };

  const handleReset = () => {
    setFormData({
      summary: issue.summary || '',
      type: String(issue.type) || '',
      projectId: String(issue.projectId) || '',
      description: issue.description || '',
      priority: String(issue.priority) || '',
      assigneeId: String(issue.assigneeId) || '',
      tags: issue.tags || '',
      storyPoint: String(issue.storyPoint) || '',
      sprint: String(issue.sprint) || '',
      status: String(issue.status) || ''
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
    formData.status &&
    formData.storyPoint &&
    formData.sprint;

  const assignees = users.filter((u) => u.role === 'ASSIGNEE');

  return (
    <div className="form-container form-container--wide">
      <h2 className="form-container__title">Edit Issue</h2>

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
            Project <span className="form-field__required">*</span>
          </label>
          <input
            type="text"
            className="form-field__input"
            value={projectName}
            disabled
            style={{ backgroundColor: '#f6f8fa', cursor: 'not-allowed', color: '#586069' }}
          />
          <input type="hidden" name="projectId" value={formData.projectId} />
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
            placeholder="Enter issue description"
            maxLength={500}
          />
          {touched.description && errors.description && (
            <div className="form-field__error">{errors.description}</div>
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

        <div className="form-field">
          <label className="form-field__label">
            Status <span className="form-field__required">*</span>
          </label>
          <select
            className={`form-field__select ${
              touched.status && errors.status
                ? 'form-field__select--error'
                : ''
            }`}
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
            required
          >
            <option value="">Select Status</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {touched.status && errors.status && (
            <div className="form-field__error">{errors.status}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">Tags</label>
          <input
            type="text"
            className="form-field__input"
            value={formData.tags}
            onChange={(e) => handleChange('tags', e.target.value)}
            placeholder="Enter tags"
            maxLength={100}
          />
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Story Point (Prime Number){' '}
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
            placeholder="Enter story point"
            required
          />
          {touched.storyPoint && errors.storyPoint && (
            <div className="form-field__error">{errors.storyPoint}</div>
          )}
        </div>

        {error && <div className="form-error-banner">{error}</div>}

        <div className="form-actions">
          <button
            type="submit"
            className="form-actions__btn form-actions__btn--primary"
            disabled={isLoading || !isFormValid}
          >
            {isLoading ? 'Updating...' : 'Update Issue'}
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