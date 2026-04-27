const express = require('express');
const router = express.Router();
const { createReview, getCounsellorReviews } = require('../controllers/reviewController');
const verifyToken = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.post('/', verifyToken, roleCheck('student'), createReview);
router.get('/counsellor/:id', verifyToken, getCounsellorReviews);

module.exports = router;
