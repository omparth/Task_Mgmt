const User = require('../models/User');

const getEmployees = async (req, res, next) => {
  try {
    const employees = await User.find({ role: 'EMPLOYEE' })
      .select('name email role createdAt')
      .sort({ name: 1 });

    return res.status(200).json({ employees });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEmployees };
