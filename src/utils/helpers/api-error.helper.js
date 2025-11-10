/**
 * Handle API errors with specific handling for permission-related errors
 * @param {Object} error - Axios error object
 * @param {string} operation - The operation being performed (e.g., 'create', 'update', 'delete')
 * @param {string} resource - The resource name (e.g., 'budget-trackers', 'projects')
 * @returns {Object} - Formatted error response
 */
export const handleApiError = (error, operation = 'operation', resource = 'resource') => {
  const status = error?.response?.status;
  const errorMessage = error?.response?.data?.error?.message || error?.message;
  
  if (status === 403) {
    return {
      success: false,
      message: `Permission denied. Please contact your administrator to enable '${operation}' permission for ${resource}.`,
      isPermissionError: true,
    };
  }
  
  if (status === 401) {
    return {
      success: false,
      message: 'Authentication required. Please log in again.',
      isAuthError: true,
    };
  }
  
  return {
    success: false,
    message: `${operation} ${resource} failed! ${errorMessage || ''}`,
    isPermissionError: false,
  };
};

/**
 * Log permission errors with helpful messages for developers
 * @param {string} resource - The resource name
 * @param {string} operation - The operation being performed
 */
export const logPermissionError = (resource, operation) => {
  console.warn(
    `${resource} ${operation} failed due to insufficient permissions. ` +
    `Please contact your administrator to enable '${operation}' permission for ${resource} in Strapi admin panel.`
  );
};