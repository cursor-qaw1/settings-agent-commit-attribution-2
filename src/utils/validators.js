/**
 * Validation functions
 */

const { isValidEmail, isEmpty } = require('./helpers');

class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

/**
 * Validate user data
 */
function validateUser(data) {
  const errors = [];

  if (isEmpty(data.name)) {
    errors.push(new ValidationError('name', 'Name is required'));
  } else if (data.name.length < 2) {
    errors.push(new ValidationError('name', 'Name must be at least 2 characters'));
  } else if (data.name.length > 100) {
    errors.push(new ValidationError('name', 'Name must be less than 100 characters'));
  }

  if (isEmpty(data.email)) {
    errors.push(new ValidationError('email', 'Email is required'));
  } else if (!isValidEmail(data.email)) {
    errors.push(new ValidationError('email', 'Invalid email format'));
  }

  return errors;
}

/**
 * Validate board data
 */
function validateBoard(data) {
  const errors = [];

  if (isEmpty(data.name)) {
    errors.push(new ValidationError('name', 'Board name is required'));
  } else if (data.name.length > 200) {
    errors.push(new ValidationError('name', 'Board name must be less than 200 characters'));
  }

  if (data.description && data.description.length > 5000) {
    errors.push(new ValidationError('description', 'Description must be less than 5000 characters'));
  }

  return errors;
}

/**
 * Validate card data
 */
function validateCard(data) {
  const errors = [];

  if (isEmpty(data.title)) {
    errors.push(new ValidationError('title', 'Card title is required'));
  } else if (data.title.length > 500) {
    errors.push(new ValidationError('title', 'Card title must be less than 500 characters'));
  }

  if (data.description && data.description.length > 10000) {
    errors.push(new ValidationError('description', 'Description must be less than 10000 characters'));
  }

  if (data.dueDate && isNaN(Date.parse(data.dueDate))) {
    errors.push(new ValidationError('dueDate', 'Invalid due date'));
  }

  if (data.estimatedHours && (data.estimatedHours < 0 || data.estimatedHours > 1000)) {
    errors.push(new ValidationError('estimatedHours', 'Estimated hours must be between 0 and 1000'));
  }

  return errors;
}

/**
 * Validate list data
 */
function validateList(data) {
  const errors = [];

  if (isEmpty(data.name)) {
    errors.push(new ValidationError('name', 'List name is required'));
  } else if (data.name.length > 200) {
    errors.push(new ValidationError('name', 'List name must be less than 200 characters'));
  }

  if (data.wipLimit !== null && data.wipLimit !== undefined) {
    if (!Number.isInteger(data.wipLimit) || data.wipLimit < 0) {
      errors.push(new ValidationError('wipLimit', 'WIP limit must be a positive integer'));
    }
  }

  return errors;
}

/**
 * Validate comment data
 */
function validateComment(data) {
  const errors = [];

  if (isEmpty(data.text)) {
    errors.push(new ValidationError('text', 'Comment text is required'));
  } else if (data.text.length > 10000) {
    errors.push(new ValidationError('text', 'Comment must be less than 10000 characters'));
  }

  return errors;
}

/**
 * Check if validation passed
 */
function isValid(errors) {
  return errors.length === 0;
}

/**
 * Format errors for display
 */
function formatErrors(errors) {
  return errors.reduce((acc, err) => {
    acc[err.field] = err.message;
    return acc;
  }, {});
}

module.exports = {
  ValidationError,
  validateUser,
  validateBoard,
  validateCard,
  validateList,
  validateComment,
  isValid,
  formatErrors
};
