/**
 * Formats a date string into a human-readable format.
 * @param {string|Date} date - The date to format.
 * @returns {string} Formatted date string (e.g., "Jan 15, 2026") or 'N/A'.
 */
export const formatDate = (date) => {
  if (!date) return 'N/A';
  try {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return 'N/A';
  }
};

/**
 * Returns today's date in YYYY-MM-DD format.
 * @returns {string}
 */
export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Truncates a string to a specified length and appends ellipsis.
 * @param {string} str
 * @param {number} maxLength
 * @returns {string}
 */
export const truncateString = (str, maxLength = 100) => {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return `${str.substring(0, maxLength)}...`;
};

/**
 * Capitalizes the first letter of a string.
 * @param {string} str
 * @returns {string}
 */
export const capitalizeFirst = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};