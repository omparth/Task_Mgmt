const Task = require('../models/Task');

const getDashboardStats = async (req, res, next) => {
  try {
    const matchStage = req.user.role === 'EMPLOYEE' ? { assignedTo: req.user._id } : {};

    const grouped = await Task.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const counts = {
      PENDING: 0,
      IN_PROGRESS: 0,
      COMPLETED: 0,
    };

    for (const item of grouped) {
      if (Object.prototype.hasOwnProperty.call(counts, item._id)) {
        counts[item._id] = item.count;
      }
    }

    const total = counts.PENDING + counts.IN_PROGRESS + counts.COMPLETED;

    return res.status(200).json({
      stats: {
        total,
        pending: counts.PENDING,
        inProgress: counts.IN_PROGRESS,
        completed: counts.COMPLETED,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats };
