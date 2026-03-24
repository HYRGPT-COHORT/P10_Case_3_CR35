export const PRIORITY_MAP = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH'
};

export const PRIORITY_COLORS = {
  HIGH: '#d73a49',
  MEDIUM: '#e36209',
  LOW: '#28a745'
};

export const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'LOW' },
  { value: 'MEDIUM', label: 'MEDIUM' },
  { value: 'HIGH', label: 'HIGH' }
];

/**
 * Returns the color associated with a given priority value.
 * @param {string|number} priority
 * @returns {string} hex color
 */
export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'HIGH':
    case 2:
      return PRIORITY_COLORS.HIGH;
    case 'MEDIUM':
    case 1:
      return PRIORITY_COLORS.MEDIUM;
    case 'LOW':
    case 0:
      return PRIORITY_COLORS.LOW;
    default:
      return '#6a737d';
  }
};