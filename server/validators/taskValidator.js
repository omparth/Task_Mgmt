const { body, param, query } = require('express-validator');

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('assignedTo')
    .notEmpty()
    .withMessage('Assigned employee is required')
    .isMongoId()
    .withMessage('Invalid employee ID'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage('Priority must be LOW, MEDIUM, or HIGH'),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage('Status must be PENDING, IN_PROGRESS, or COMPLETED'),
  body('dueDate')
    .notEmpty()
    .withMessage('Due date is required')
    .isISO8601()
    .withMessage('Please provide a valid due date'),
];

const updateTaskValidation = [
  param('id').isMongoId().withMessage('Invalid task ID'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('assignedTo')
    .optional()
    .isMongoId()
    .withMessage('Invalid employee ID'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage('Priority must be LOW, MEDIUM, or HIGH'),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage('Status must be PENDING, IN_PROGRESS, or COMPLETED'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid due date'),
];

const updateStatusValidation = [
  param('id').isMongoId().withMessage('Invalid task ID'),
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(STATUSES)
    .withMessage('Status must be PENDING, IN_PROGRESS, or COMPLETED'),
];

const taskIdValidation = [
  param('id').isMongoId().withMessage('Invalid task ID'),
];

const listTasksValidation = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(STATUSES)
    .withMessage('Invalid status filter'),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn(PRIORITIES)
    .withMessage('Invalid priority filter'),
  query('assignedTo')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Invalid assignedTo filter'),
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];

module.exports = {
  createTaskValidation,
  updateTaskValidation,
  updateStatusValidation,
  taskIdValidation,
  listTasksValidation,
};
