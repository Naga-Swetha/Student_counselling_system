const pool = require('../config/db');

// GET /api/counsellors — list approved counsellors with filters & pagination
const getAllCounsellors = async (req, res, next) => {
  try {
    const { search = '', specialization = '', page = 1, limit = 9, sort = 'rating' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = 'WHERE cp.is_approved = 1 AND u.is_active = 1';
    const params = [];

    if (search) {
      whereClause += ' AND (u.name LIKE ? OR cp.bio LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (specialization) {
      whereClause += ' AND cp.specialization LIKE ?';
      params.push(`%${specialization}%`);
    }

    const sortMap = {
      rating: 'cp.rating DESC',
      experience: 'cp.experience_years DESC',
      price_asc: 'cp.hourly_rate ASC',
      price_desc: 'cp.hourly_rate DESC',
    };
    const orderBy = sortMap[sort] || 'cp.rating DESC';

    const countQuery = `
      SELECT COUNT(*) AS total FROM counsellor_profiles cp
      JOIN users u ON u.id = cp.user_id ${whereClause}
    `;
    const dataQuery = `
      SELECT u.id, u.name, u.email, u.avatar,
             cp.bio, cp.specialization, cp.experience_years,
             cp.hourly_rate, cp.rating, cp.total_reviews, cp.availability
      FROM counsellor_profiles cp
      JOIN users u ON u.id = cp.user_id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const [[{ total }]] = await pool.query(countQuery, params);
    const [counsellors] = await pool.query(dataQuery, [...params, parseInt(limit), offset]);

    res.json({
      success: true,
      data: counsellors,
      pagination: {
        total, page: parseInt(page), limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/counsellors/:id
const getCounsellorById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.avatar, u.phone,
              cp.bio, cp.specialization, cp.experience_years,
              cp.hourly_rate, cp.rating, cp.total_reviews, cp.availability
       FROM counsellor_profiles cp
       JOIN users u ON u.id = cp.user_id
       WHERE u.id = ? AND cp.is_approved = 1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Counsellor not found.' });
    }

    // Get recent reviews
    const [reviews] = await pool.query(
      `SELECT r.rating, r.comment, r.created_at, u.name AS student_name, u.avatar AS student_avatar
       FROM reviews r JOIN users u ON u.id = r.student_id
       WHERE r.counsellor_id = ?
       ORDER BY r.created_at DESC LIMIT 5`,
      [req.params.id]
    );

    res.json({ success: true, data: { ...rows[0], reviews } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/counsellors/profile — counsellor updates own profile
const updateCounsellorProfile = async (req, res, next) => {
  try {
    const { bio, specialization, experience_years, hourly_rate, availability } = req.body;

    await pool.query(
      `UPDATE counsellor_profiles SET
        bio = COALESCE(?, bio),
        specialization = COALESCE(?, specialization),
        experience_years = COALESCE(?, experience_years),
        hourly_rate = COALESCE(?, hourly_rate),
        availability = COALESCE(?, availability)
       WHERE user_id = ?`,
      [bio, specialization, experience_years, hourly_rate,
       availability ? JSON.stringify(availability) : null,
       req.user.id]
    );

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/counsellors/profile/me — counsellor gets own full profile
const getOwnProfile = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.avatar, u.phone,
              cp.bio, cp.specialization, cp.experience_years,
              cp.hourly_rate, cp.rating, cp.total_reviews, cp.availability, cp.is_approved
       FROM counsellor_profiles cp
       JOIN users u ON u.id = cp.user_id
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// AI-based recommendation
const getRecommendations = async (req, res, next) => {
  try {
    const { concern = '' } = req.query;

    const [counsellors] = await pool.query(
      `SELECT u.id, u.name, u.avatar,
              cp.bio, cp.specialization, cp.experience_years, cp.hourly_rate,
              cp.rating, cp.total_reviews
       FROM counsellor_profiles cp
       JOIN users u ON u.id = cp.user_id
       WHERE cp.is_approved = 1 AND u.is_active = 1`
    );

    const keywords = concern.toLowerCase().split(/\s+/).filter(Boolean);

    const scored = counsellors.map((c) => {
      const specs = (c.specialization || '').toLowerCase();
      const bio = (c.bio || '').toLowerCase();
      let matchScore = 0;
      keywords.forEach((kw) => {
        if (specs.includes(kw)) matchScore += 2;
        if (bio.includes(kw)) matchScore += 1;
      });

      const ratingScore = (c.rating / 5) * 40;
      const expScore = Math.min(c.experience_years / 10, 1) * 20;
      const score = ratingScore + expScore + matchScore * 10;
      return { ...c, score: Math.round(score) };
    });

    scored.sort((a, b) => b.score - a.score);

    res.json({ success: true, data: scored.slice(0, 3) });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllCounsellors, getCounsellorById, updateCounsellorProfile,
  getOwnProfile, getRecommendations,
};
