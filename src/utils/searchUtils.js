/**
 * Filters an array of items using a regex pattern matched against specified fields.
 * Falls back to simple string includes if regex is invalid.
 * @param {Array} items - Array of objects to filter.
 * @param {string} searchText - The search text / regex pattern.
 * @param {string[]} fields - Object keys to search against.
 * @returns {Array} Filtered items.
 */
export const filterBySearch = (items, searchText, fields) => {
  if (!searchText) return items;
  try {
    const regex = new RegExp(searchText, 'i');
    return items.filter((item) =>
      fields.some((field) => {
        const value = item[field];
        return value && regex.test(String(value));
      })
    );
  } catch {
    // Fallback: plain includes if regex is invalid
    const lower = searchText.toLowerCase();
    return items.filter((item) =>
      fields.some((field) => {
        const value = item[field];
        return value && String(value).toLowerCase().includes(lower);
      })
    );
  }
};