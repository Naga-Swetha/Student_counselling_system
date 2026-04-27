const express = require('express');
const router = express.Router();
const {
  bookAppointment, getAppointments, updateAppointmentStatus,
  getAppointmentById, getBookedSlots,
} = require('../controllers/appointmentController');
const verifyToken = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.post('/', verifyToken, roleCheck('student'), bookAppointment);
router.get('/', verifyToken, getAppointments);
router.get('/booked-slots', verifyToken, getBookedSlots);
router.get('/:id', verifyToken, getAppointmentById);
router.patch('/:id/status', verifyToken, roleCheck('counsellor', 'student', 'admin'), updateAppointmentStatus);

module.exports = router;
