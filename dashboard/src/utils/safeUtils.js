/**
 * Utility functions for safe value handling to prevent runtime errors
 */

/**
 * Safely formats a number with fallback
 * @param {any} value - The value to format
 * @param {string} fallback - Fallback value if value is invalid
 * @returns {string} Formatted number or fallback
 */
export const safeNumber = (value, fallback = "--") => {
  if (typeof value === "number" && !isNaN(value)) {
    return value.toFixed(2);
  }
  return fallback;
};

/**
 * Safely formats currency with fallback
 * @param {any} value - The value to format
 * @param {string} fallback - Fallback value if value is invalid
 * @returns {string} Formatted currency or fallback
 */
export const safeCurrency = (value, fallback = "--") => {
  if (typeof value === "number" && !isNaN(value)) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
  return fallback;
};

/**
 * Safely gets text with fallback
 * @param {any} value - The value to get text from
 * @param {string} fallback - Fallback value if value is invalid
 * @returns {string} Text or fallback
 */
export const safeText = (value, fallback = "--") => {
  if (value && typeof value === "string" && value.trim()) {
    return value.trim();
  }
  return fallback;
};

/**
 * Safely gets first character with fallback
 * @param {any} value - The value to get first character from
 * @param {string} fallback - Fallback character if value is invalid
 * @returns {string} First character or fallback
 */
export const safeFirstChar = (value, fallback = "?") => {
  if (value && typeof value === "string" && value.trim()) {
    return value.trim().charAt(0).toUpperCase();
  }
  return fallback;
};

/**
 * Safely formats percentage with fallback
 * @param {any} value - The value to format as percentage
 * @param {string} fallback - Fallback value if value is invalid
 * @returns {string} Formatted percentage or fallback
 */
export const safePercentage = (value, fallback = "--") => {
  if (typeof value === "number" && !isNaN(value)) {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  }
  return fallback;
};

/**
 * Safely checks if value is a valid array
 * @param {any} value - The value to check
 * @returns {boolean} True if value is a valid array
 */
export const safeIsArray = (value) => {
  return Array.isArray(value) && value.length > 0;
};

/**
 * Safely maps over an array with fallback
 * @param {any} array - The array to map over
 * @param {function} callback - The mapping function
 * @param {any} fallback - Fallback value if array is invalid
 * @returns {any} Mapped array or fallback
 */
export const safeMap = (array, callback, fallback = []) => {
  if (safeIsArray(array)) {
    return array.map(callback);
  }
  return fallback;
};

/**
 * Safely reduces an array with fallback
 * @param {any} array - The array to reduce
 * @param {function} callback - The reduce function
 * @param {any} initialValue - Initial value for reduce
 * @param {any} fallback - Fallback value if array is invalid
 * @returns {any} Reduced value or fallback
 */
export const safeReduce = (array, callback, initialValue, fallback = initialValue) => {
  if (safeIsArray(array)) {
    return array.reduce(callback, initialValue);
  }
  return fallback;
};

/**
 * Safely gets object property with fallback
 * @param {any} obj - The object to get property from
 * @param {string} prop - The property name
 * @param {any} fallback - Fallback value if property is invalid
 * @returns {any} Property value or fallback
 */
export const safeGet = (obj, prop, fallback = null) => {
  if (obj && typeof obj === "object" && obj.hasOwnProperty(prop)) {
    return obj[prop];
  }
  return fallback;
};

/**
 * Safely formats date with fallback
 * @param {any} timestamp - The timestamp to format
 * @param {string} fallback - Fallback value if timestamp is invalid
 * @returns {string} Formatted date or fallback
 */
export const safeDate = (timestamp, fallback = "N/A") => {
  if (timestamp && !isNaN(new Date(timestamp).getTime())) {
    return new Date(timestamp).toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  return fallback;
};

/**
 * Safely calculates P&L with fallback
 * @param {any} currentValue - Current value
 * @param {any} investedValue - Invested value
 * @param {string} fallback - Fallback value if calculation fails
 * @returns {string} Calculated P&L or fallback
 */
export const safePnL = (currentValue, investedValue, fallback = "--") => {
  const current = typeof currentValue === "number" && !isNaN(currentValue) ? currentValue : 0;
  const invested = typeof investedValue === "number" && !isNaN(investedValue) ? investedValue : 0;
  
  if (invested === 0) return fallback;
  
  const pnl = current - invested;
  return safeCurrency(pnl, fallback);
};

/**
 * Safely calculates P&L percentage with fallback
 * @param {any} currentValue - Current value
 * @param {any} investedValue - Invested value
 * @param {string} fallback - Fallback value if calculation fails
 * @returns {string} Calculated P&L percentage or fallback
 */
export const safePnLPercentage = (currentValue, investedValue, fallback = "--") => {
  const current = typeof currentValue === "number" && !isNaN(currentValue) ? currentValue : 0;
  const invested = typeof investedValue === "number" && !isNaN(investedValue) ? investedValue : 0;
  
  if (invested === 0) return fallback;
  
  const pnlPercentage = ((current - invested) / invested) * 100;
  return safePercentage(pnlPercentage, fallback);
};
