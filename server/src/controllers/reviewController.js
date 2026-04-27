const pool = require('../config/db');

// POST /api/reviews
const createReview = async (req, res, next) => {
  try {
    const { appointment_id, rating, comment } = req.body;
    const student_id = req.user.id;

    if (!appointment_id || !rating) {
      return res.status(400).json({ success: false, message: 'Appointment and rating required.' });
    }

    // Verify appointment belongs to student and is completed
    const [apts] = await pool.query(
      'SELECT * FROM appointments WHERE id = ? AND student_id = ? AND status = "completed"',
      [appointment_id, student_id]
    );
    if (apts.length === 0) {
      return res.status(403).json({ success: false, message: 'Can only review completed appointments.' });
    }

    const counsellor_id = apts[0].counsellor_id;

    // Check duplicate review
    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE appointment_id = ?', [appointment_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Already reviewed this appointment.' });
    }

    await pool.query(
      'INSERT INTO reviews (student_id, counsellor_id, appointment_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [student_id, counsellor_id, appointment_id, rating, comment || null]
    );

    // Recalculate counsellor average
    const [[stats]] = await pool.query(
      'SELECT AVG(rating) AS avg_rating, COUNT(*) AS total FROM reviews WHERE counsellor_id = ?',
      [counsellor_id]
    );
    await pool.query(
      'UPDATE counsellor_profiles SET rating = ?, total_reviews = ? WHERE user_id = ?',
      [parseFloat(stats.avg_rating).toFixed(2), stats.total, counsellor_id]
    );

    res.status(201).json({ success: true, message: 'Review submitted successfully.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/reviews/counsellor/:id
const getCounsellorReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [reviews] = await pool.query(
      `SELECT r.*, u.name AS student_name, u.avatar AS student_avatar
       FROM reviews r JOIN users u ON u.id = r.student_id
       WHERE r.counsellor_id = ?
       ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
      [req.params.id, parseInt(limit), offset]
    );

    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

module.exports = { createReview, getCounsellorReviews };
