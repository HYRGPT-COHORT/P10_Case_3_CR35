/**
 * Checks whether a number is prime.
 * @param {number} num
 * @returns {boolean}
 */
export const isPrime = (num) => {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
};

/**
 * Validates that a story point is a positive prime number.
 * @param {string|number} value
 * @returns {{ valid: boolean, message: string }}
 */
export const validateStoryPoint = (value) => {
  if (!value || String(value).trim().length === 0) {
    return { valid: false, message: 'Story Point is required' };
  }
  const num = Number(value);
  if (isNaN(num) || num <= 0) {
    return { valid: false, message: 'Story Point must be a positive number' };
  }
  if (!isPrime(num)) {
    return { valid: false, message: 'Story Point must be a prime number' };
  }
  return { valid: true, message: '' };
};