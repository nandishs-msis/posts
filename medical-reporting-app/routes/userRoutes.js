const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { User } = require('../models');

const router = express.Router();

router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'fullName', 'email', 'role', 'specialty', 'createdAt'],
      order: [['fullName', 'ASC']]
    });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Could not fetch users.', error: error.message });
  }
});

module.exports = router;
