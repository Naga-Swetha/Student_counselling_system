const express = require('express');
const router = express.Router();
const {
  getAllCounsellors, getCounsellorById, updateCounsellorProfile,
  getOwnProfile, getRecommendations,
} = require('../controllers/counsellorController');
const verifyToken = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', verifyToken, getAllCounsellors);
router.get('/recommendations', verifyToken, getRecommendations);
router.get('/profile/me', verifyToken, roleCheck('counsellor'), getOwnProfile);
router.get('/:id', verifyToken, getCounsellorById);
router.put('/profile', verifyToken, roleCheck('counsellor'), updateCounsellorProfile);

module.exports = router;
