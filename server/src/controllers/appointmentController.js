const pool = require('../config/db');
const { sendEmail } = require('../services/emailService');

// POST /api/appointments — student books appointment
const bookAppointment = async (req, res, next) => {
  try {
    const { counsellor_id, date, time_slot, notes } = req.body;
    const student_id = req.user.id;

    if (!counsellor_id || !date || !time_slot) {
      return res.status(400).json({ success: false, message: 'Counsellor, date and time slot are required.' });
    }

    // Check for conflict
    const [conflict] = await pool.query(
      `SELECT id FROM appointments 
       WHERE counsellor_id = ? AND date = ? AND time_slot = ?
       AND status NOT IN ('rejected','cancelled')`,
      [counsellor_id, date, time_slot]
    );
    if (conflict.length > 0) {
      return res.status(409).json({ success: false, message: 'This time slot is already booked.' });
    }

    const [result] = await pool.query(
      `INSERT INTO appointments (student_id, counsellor_id, date, time_slot, notes) VALUES (?, ?, ?, ?, ?)`,
      [student_id, counsellor_id, date, time_slot, notes || null]
    );

    // Notification for counsellor
    await pool.query(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`,
      [counsellor_id, 'New Appointment Request',
       `You have a new appointment request for ${date} at ${time_slot}.`, 'appointment']
    );

    // Send email notification (non-blocking)
    const [[student]] = await pool.query('SELECT name, email FROM users WHERE id = ?', [student_id]);
    const [[counsellor]] = await pool.query('SELECT name, email FROM users WHERE id = ?', [counsellor_id]);

    sendEmail({
      to: counsellor.email,
      subject: 'New Appointment Request',
      html: `<p>Dear ${counsellor.name},</p><p>${student.name} has booked an appointment on <strong>${date}</strong> at <strong>${time_slot}</strong>.</p>`,
    }).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointmentId: result.insertId,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/appointments — get appointments for logged-in user
const getAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const user = req.user;

    let whereClause = user.role === 'student'
      ? 'WHERE a.student_id = ?'
      : user.role === 'counsellor'
      ? 'WHERE a.counsellor_id = ?'
      : 'WHERE 1=1';

    const params = user.role !== 'admin' ? [user.id] : [];

    if (status) { whereClause += ' AND a.status = ?'; params.push(status); }

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM appointments a ${whereClause}`, params
    );

    const [appointments] = await pool.query(
      `SELECT a.*, 
              s.name AS student_name, s.avatar AS student_avatar, s.email AS student_email,
              c.name AS counsellor_name, c.avatar AS counsellor_avatar, c.email AS counsellor_email
       FROM appointments a
       JOIN users s ON s.id = a.student_id
       JOIN users c ON c.id = a.counsellor_id
       ${whereClause}
       ORDER BY a.date DESC, a.time_slot DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      success: true,
      data: appointments,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/appointments/:id/status — counsellor accepts/rejects
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, meeting_link } = req.body;

    const validStatuses = ['accepted', 'rejected', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Appointment not found.' });

    const apt = rows[0];

    // Only counsellor can accept/reject, student can cancel
    if (req.user.role === 'counsellor' && apt.counsellor_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await pool.query(
      'UPDATE appointments SET status = ?, meeting_link = COALESCE(?, meeting_link) WHERE id = ?',
      [status, meeting_link || null, id]
    );

    // Notify student
    await pool.query(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`,
      [apt.student_id, `Appointment ${status}`,
       `Your appointment on ${apt.date} at ${apt.time_slot} has been ${status}.`, 'appointment']
    );

    res.json({ success: true, message: `Appointment ${status}.` });
  } catch (err) {
    next(err);
  }
};

// GET /api/appointments/:id
const getAppointmentById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, 
              s.name AS student_name, s.avatar AS student_avatar,
              c.name AS counsellor_name, c.avatar AS counsellor_avatar
       FROM appointments a
       JOIN users s ON s.id = a.student_id
       JOIN users c ON c.id = a.counsellor_id
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// GET /api/appointments/booked-slots?counsellor_id=&date=
const getBookedSlots = async (req, res, next) => {
  try {
    const { counsellor_id, date } = req.query;
    const [slots] = await pool.query(
      `SELECT time_slot FROM appointments
       WHERE counsellor_id = ? AND date = ? AND status NOT IN ('rejected','cancelled')`,
      [counsellor_id, date]
    );
    res.json({ success: true, data: slots.map((s) => s.time_slot) });
  } catch (err) {
    next(err);
  }
};

module.exports = { bookAppointment, getAppointments, updateAppointmentStatus, getAppointmentById, getBookedSlots };
