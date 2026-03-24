/**
 * Validates an email address.
 * @param {string} email
 * @returns {{ valid: boolean, message: string }}
 */
export const validateEmail = (email) => {
  if (!email) return { valid: false, message: 'Email is required' };
  if (!email.includes('@')) {
    return { valid: false, message: 'Invalid email format' };
  }
  return { valid: true, message: '' };
};

/**
 * Validates a password (min 6 chars).
 * @param {string} password
 * @returns {{ valid: boolean, message: string }}
 */
export const validatePassword = (password) => {
  if (!password) return { valid: false, message: 'Password is required' };
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  return { valid: true, message: '' };
};

/**
 * Validates a non-empty name field.
 * @param {string} name
 * @returns {{ valid: boolean, message: string }}
 */
export const validateName = (name) => {
  if (!name || name.trim() === '') {
    return { valid: false, message: 'Name is required' };
  }
  return { valid: true, message: '' };
};

/**
 * Validates a project name.
 * @param {string} name
 * @returns {{ valid: boolean, message: string }}
 */
export const validateProjectName = (name) => {
  if (!name || name.trim() === '') {
    return { valid: false, message: 'Project name is required' };
  }
  if (name.length > 150) {
    return { valid: false, message: 'Project name cannot exceed 150 characters' };
  }
  return { valid: true, message: '' };
};

/**
 * Validates a summary field.
 * @param {string} summary
 * @returns {{ valid: boolean, message: string }}
 */
export const validateSummary = (summary) => {
  if (!summary || summary.trim() === '') {
    return { valid: false, message: 'Summary is required' };
  }
  if (summary.length > 150) {
    return { valid: false, message: 'Summary cannot exceed 150 characters' };
  }
  return { valid: true, message: '' };
};

/**
 * Validates a description field.
 * @param {string} description
 * @param {boolean} isRequired
 * @returns {{ valid: boolean, message: string }}
 */
export const validateDescription = (description, isRequired = false) => {
  if (isRequired && (!description || description.trim() === '')) {
    return { valid: false, message: 'Description is required' };
  }
  if (description && description.length > 500) {
    return { valid: false, message: 'Description cannot exceed 500 characters' };
  }
  return { valid: true, message: '' };
};

/**
 * Validates that a value is not empty.
 * @param {*} value
 * @param {string} fieldName
 * @returns {{ valid: boolean, message: string }}
 */
export const validateRequired = (value, fieldName) => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return { valid: false, message: `${fieldName} is required` };
  }
  return { valid: true, message: '' };
};

/**
 * Validates a sprint number (positive integer).
 * @param {string|number} sprint
 * @returns {{ valid: boolean, message: string }}
 */
export const validateSprint = (sprint) => {
  if (!sprint) return { valid: false, message: 'Sprint is required' };
  const sprintNum = Number(sprint);
  if (!Number.isInteger(sprintNum) || sprintNum <= 0) {
    return { valid: false, message: 'Sprint must be a positive integer' };
  }
  return { valid: true, message: '' };
};

/**
 * Validates a date range (end must be after start).
 * @param {string} startDate
 * @param {string} endDate
 * @returns {{ valid: boolean, message: string }}
 */
export const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) {
    return { valid: false, message: 'Both start and end dates are required' };
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (end < start) {
    return { valid: false, message: 'End date must be after start date' };
  }
  return { valid: true, message: '' };
};