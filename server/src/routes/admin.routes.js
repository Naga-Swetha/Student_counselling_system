const express = require('express');
const router = express.Router();
const {
  getAllUsers, toggleUserStatus, approveCounsellor,
  getAnalytics, getAllAppointments, getPendingCounsellors,
} = require('../controllers/adminController');
const verifyToken = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const adminOnly = [verifyToken, roleCheck('admin')];

router.get('/users', ...adminOnly, getAllUsers);
router.patch('/users/:id/status', ...adminOnly, toggleUserStatus);
router.patch('/counsellors/:id/approve', ...adminOnly, approveCounsellor);
router.get('/counsellors/pending', ...adminOnly, getPendingCounsellors);
router.get('/analytics', ...adminOnly, getAnalytics);
router.get('/appointments', ...adminOnly, getAllAppointments);

module.exports = router;
