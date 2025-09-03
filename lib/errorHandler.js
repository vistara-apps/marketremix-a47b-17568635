/**
 * @fileoverview Error handling utilities for the application
 */

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  /**
   * Create a new API error
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {Object} data - Additional error data
   */
  constructor(message, statusCode = 500, data = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.data = data;
  }
}

/**
 * Handle API errors and return appropriate response
 * @param {Error} error - The error to handle
 * @returns {Response} HTTP response
 */
export function handleApiError(error) {
  console.error('API Error:', error);
  
  if (error instanceof ApiError) {
    return new Response(
      JSON.stringify({
        error: error.message,
        data: error.data,
      }),
      {
        status: error.statusCode,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
  
  // Handle other types of errors
  return new Response(
    JSON.stringify({
      error: 'Internal server error',
    }),
    {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Validate required fields in a request body
 * @param {Object} body - Request body
 * @param {Array<string>} requiredFields - List of required field names
 * @throws {ApiError} If any required fields are missing
 */
export function validateRequiredFields(body, requiredFields) {
  const missingFields = requiredFields.filter(field => !body[field]);
  
  if (missingFields.length > 0) {
    throw new ApiError(
      `Missing required fields: ${missingFields.join(', ')}`,
      400,
      { missingFields }
    );
  }
}

/**
 * Handle form validation errors
 * @param {Object} errors - Validation errors
 * @returns {Object} Formatted errors
 */
export function formatValidationErrors(errors) {
  return Object.entries(errors).reduce((acc, [field, error]) => {
    acc[field] = error.message;
    return acc;
  }, {});
}

/**
 * Create a try-catch wrapper for API route handlers
 * @param {Function} handler - API route handler
 * @returns {Function} Wrapped handler
 */
export function withErrorHandling(handler) {
  return async (req, ...args) => {
    try {
      return await handler(req, ...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
}

