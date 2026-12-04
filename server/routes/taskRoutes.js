const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createTaskValidation,
  updateTaskValidation,
  updateStatusValidation,
  taskIdValidation,
  listTasksValidation,
} = require('../validators/taskValidator');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(authorize('ADMIN'), createTaskValidation, validate, createTask)
  .get(listTasksValidation, validate, getTasks);

router
  .route('/:id')
  .get(taskIdValidation, validate, getTaskById)
  .put(authorize('ADMIN'), updateTaskValidation, validate, updateTask)
  .delete(authorize('ADMIN'), taskIdValidation, validate, deleteTask);

router.patch('/:id/status', updateStatusValidation, validate, updateTaskStatus);

module.exports = router;
