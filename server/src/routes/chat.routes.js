const express = require('express');
const router = express.Router();
const { getMessages, sendMessage, getConversations, getUserInfoForChat } = require('../controllers/chatController');
const verifyToken = require('../middleware/auth');

router.get('/conversations', verifyToken, getConversations);
router.get('/user/:userId', verifyToken, getUserInfoForChat);
router.get('/:userId', verifyToken, getMessages);
router.post('/', verifyToken, sendMessage);

module.exports = router;
