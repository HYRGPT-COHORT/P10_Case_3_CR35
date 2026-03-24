import { useRef, useState } from 'react';
import useAuth from '../hooks/useAuth';
import { validateProjectName, validateDateRange } from '../utils/validators';
import { getTodayDate } from '../utils/formatters';
import './FormStyles.css';

export default function CreateProjectForm({
  onSubmit,
  isLoading = false,
  error = ''
}) {
  const { user } = useAuth();
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [startDate, setStartDate] = useState('');

  const validateForm = () => {
    const formData = new FormData(formRef.current);
    const projectName = formData.get('projectName');
    const startDate = formData.get('startDate');
    const endDate = formData.get('endDate');
    const newErrors = {};

    const nameValidation = validateProjectName(projectName);
    if (!nameValidation.valid) {
      newErrors.projectName = nameValidation.message;
    }

    const dateValidation = validateDateRange(startDate, endDate);
    if (!dateValidation.valid) {
      newErrors.dates = dateValidation.message;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

 

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ projectName: true, startDate: true, endDate: true });

    if (validateForm()) {
      const formData = new FormData(formRef.current);
      let userId = null;
      if (user?.userId !== undefined && user?.userId !== null) {
        userId = parseInt(user.userId, 10);
      } else if (user?.id !== undefined && user?.id !== null) {
        userId = parseInt(user.id, 10);
      }

      if (!userId || Number.isNaN(userId) || userId === 0) {
        setErrors((prev) => ({
          ...prev,
          projectOwner: 'Invalid or missing user ID. Please re-login.'
        }));
        return;
      }

      const projectData = {
        projectName: formData.get('projectName')?.toString().trim(),
        ownerId: userId, // changed from projectOwner
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate')
      };

      onSubmit(projectData);
    }
  };


  const handleReset = () => {
    formRef.current.reset();
    setErrors({});
    setTouched({});
    setStartDate('');
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateForm();
  };

  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
    handleBlur('startDate');
  };

  return (
    <div className="form-container">
      <h2 className="form-container__title">Create New Project</h2>

      <form ref={formRef} onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="form-field__label">
            Project Name <span className="form-field__required">*</span>
          </label>
          <input
            type="text"
            name="projectName"
            className={`form-field__input ${
              touched.projectName && errors.projectName
                ? 'form-field__input--error'
                : ''
            }`}
            placeholder="Enter project name"
            required
            maxLength={150}
            onBlur={() => handleBlur('projectName')}
          />
          {touched.projectName && errors.projectName && (
            <div className="form-field__error">{errors.projectName}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">Project Owner</label>
          <input
            type="text"
            name="projectOwnerDisplay"
            className="form-field__input form-field__input--disabled"
            value={user?.name || ''}
            disabled
          />
          {errors.projectOwner && (
            <div className="form-field__error">{errors.projectOwner}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">
            Start Date <span className="form-field__required">*</span>
          </label>
          <input
            type="date"
            name="startDate"
            className={`form-field__input ${
              touched.startDate && errors.dates
                ? 'form-field__input--error'
                : ''
            }`}
            required
            min={getTodayDate()}
            onChange={handleStartDateChange}
            onBlur={() => handleBlur('startDate')}
          />
          {touched.startDate && errors.dates && (
            <div className="form-field__error">{errors.dates}</div>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label">
            End Date <span className="form-field__required">*</span>
          </label>
          <input
            type="date"
            name="endDate"
            className={`form-field__input ${
              touched.endDate && errors.dates
                ? 'form-field__input--error'
                : ''
            }`}
            required
            min={startDate || getTodayDate()}
            onBlur={() => handleBlur('endDate')}
          />
          {touched.endDate && errors.dates && (
            <div className="form-field__error">{errors.dates}</div>
          )}
        </div>

        {error && <div className="form-error-banner">{error}</div>}

        <div className="form-actions">
          <button
            type="submit"
            className="form-actions__btn form-actions__btn--primary"
            disabled={isLoading || Object.keys(errors).length > 0}
          >
            {isLoading ? 'Creating...' : 'Create Project'}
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