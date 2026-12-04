const Task = require('../models/Task');
const User = require('../models/User');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const validateEmployeeAssignee = async (userId) => {
  const assignee = await User.findById(userId);
  if (!assignee) {
    return { error: { status: 404, message: 'Assigned employee not found' } };
  }
  if (assignee.role !== 'EMPLOYEE') {
    return { error: { status: 400, message: 'Tasks can only be assigned to employees' } };
  }
  return { assignee };
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo, priority, status, dueDate } = req.body;

    const { error } = await validateEmployeeAssignee(assignedTo);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    const task = await Task.create({
      title,
      description: description || '',
      assignedTo,
      createdBy: req.user._id,
      priority: priority || 'MEDIUM',
      status: status || 'PENDING',
      dueDate,
    });

    await task.populate([
      { path: 'assignedTo', select: 'name email role' },
      { path: 'createdBy', select: 'name email role' },
    ]);

    return res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, assignedTo, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (req.user.role === 'EMPLOYEE') {
      filter.assignedTo = req.user._id;
    } else if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [tasks, totalRecords] = await Promise.all([
      Task.find(filter)
        .populate('assignedTo', 'name email role')
        .populate('createdBy', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Task.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalRecords / limitNum);

    return res.status(200).json({
      tasks,
      currentPage: pageNum,
      totalPages,
      totalRecords,
    });
  } catch (err) {
    next(err);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (
      req.user.role === 'EMPLOYEE' &&
      task.assignedTo._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'Access denied. You can only view tasks assigned to you.',
      });
    }

    return res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { title, description, assignedTo, priority, status, dueDate } = req.body;

    if (assignedTo !== undefined) {
      const { error } = await validateEmployeeAssignee(assignedTo);
      if (error) {
        return res.status(error.status).json({ message: error.message });
      }
      task.assignedTo = assignedTo;
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate;

    await task.save();

    await task.populate([
      { path: 'assignedTo', select: 'name email role' },
      { path: 'createdBy', select: 'name email role' },
    ]);

    return res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
};

const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (
      req.user.role === 'EMPLOYEE' &&
      task.assignedTo.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'Access denied. You can only update the status of tasks assigned to you.',
      });
    }

    task.status = req.body.status;
    await task.save();

    await task.populate([
      { path: 'assignedTo', select: 'name email role' },
      { path: 'createdBy', select: 'name email role' },
    ]);

    return res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
