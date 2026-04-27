const pool = require('../config/db');

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = 'WHERE 1=1';
    const params = [];
    if (role) { where += ' AND role = ?'; params.push(role); }
    if (search) {
      where += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM users ${where}`, params);
    const [users] = await pool.query(
      `SELECT id, name, email, role, avatar, is_active, created_at FROM users ${where}
       ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({ success: true, data: users, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) { next(err); }
};

// PATCH /api/admin/users/:id/status
const toggleUserStatus = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT is_active FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });
    const newStatus = rows[0].is_active ? 0 : 1;
    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [newStatus, req.params.id]);
    res.json({ success: true, message: `User ${newStatus ? 'activated' : 'deactivated'}.` });
  } catch (err) { next(err); }
};

// PATCH /api/admin/counsellors/:id/approve
const approveCounsellor = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE counsellor_profiles SET is_approved = 1 WHERE user_id = ?', [id]);

    // Notify counsellor
    await pool.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [id, 'Profile Approved', 'Your counsellor profile has been approved! You can now receive appointments.', 'system']
    );

    res.json({ success: true, message: 'Counsellor approved.' });
  } catch (err) { next(err); }
};

// GET /api/admin/analytics
const getAnalytics = async (req, res, next) => {
  try {
    const [[{ total_users }]] = await pool.query('SELECT COUNT(*) AS total_users FROM users');
    const [[{ total_students }]] = await pool.query("SELECT COUNT(*) AS total_students FROM users WHERE role = 'student'");
    const [[{ total_counsellors }]] = await pool.query('SELECT COUNT(*) AS total_counsellors FROM counsellor_profiles WHERE is_approved = 1');
    const [[{ pending_counsellors }]] = await pool.query('SELECT COUNT(*) AS pending_counsellors FROM counsellor_profiles WHERE is_approved = 0');
    const [[{ total_appointments }]] = await pool.query('SELECT COUNT(*) AS total_appointments FROM appointments');
    const [[{ completed_appointments }]] = await pool.query("SELECT COUNT(*) AS completed_appointments FROM appointments WHERE status = 'completed'");
    const [[{ total_messages }]] = await pool.query('SELECT COUNT(*) AS total_messages FROM messages');

    // Monthly appointments (last 6 months)
    const [monthly] = await pool.query(
      `SELECT strftime('%Y-%m', date) AS month, COUNT(*) AS count
       FROM appointments
       WHERE date >= date('now', '-6 months')
       GROUP BY strftime('%Y-%m', date)
       ORDER BY strftime('%Y-%m', date) ASC`
    );

    // Appointments by status
    const [byStatus] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM appointments GROUP BY status`
    );

    // Top counsellors
    const [topCounsellors] = await pool.query(
      `SELECT u.name, cp.rating, cp.total_reviews, cp.experience_years
       FROM counsellor_profiles cp JOIN users u ON u.id = cp.user_id
       WHERE cp.is_approved = 1 ORDER BY cp.rating DESC LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        stats: { total_users, total_students, total_counsellors, pending_counsellors, total_appointments, completed_appointments, total_messages },
        monthly,
        byStatus,
        topCounsellors,
      },
    });
  } catch (err) { next(err); }
};

// GET /api/admin/appointments
const getAllAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = 'WHERE 1=1';
    const params = [];
    if (status) { where += ' AND a.status = ?'; params.push(status); }

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM appointments a ${where}`, params);
    const [apts] = await pool.query(
      `SELECT a.*, s.name AS student_name, c.name AS counsellor_name
       FROM appointments a
       JOIN users s ON s.id = a.student_id
       JOIN users c ON c.id = a.counsellor_id
       ${where}
       ORDER BY a.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({ success: true, data: apts, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) { next(err); }
};

// GET /api/admin/pending-counsellors
const getPendingCounsellors = async (req, res, next) => {
  try {
    const [counsellors] = await pool.query(
      `SELECT u.id, u.name, u.email, u.avatar, u.created_at,
              cp.bio, cp.specialization, cp.experience_years, cp.hourly_rate
       FROM counsellor_profiles cp
       JOIN users u ON u.id = cp.user_id
       WHERE cp.is_approved = 0 AND u.is_active = 1
       ORDER BY u.created_at DESC`
    );
    res.json({ success: true, data: counsellors });
  } catch (err) { next(err); }
};

module.exports = { getAllUsers, toggleUserStatus, approveCounsellor, getAnalytics, getAllAppointments, getPendingCounsellors };
