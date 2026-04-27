const pool = require('../config/db');

// GET /api/messages/:userId — get conversation between two users
const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const myId = req.user.id;

    const [messages] = await pool.query(
      `SELECT m.*, u.name AS sender_name, u.avatar AS sender_avatar
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE (m.sender_id = ? AND m.receiver_id = ?)
          OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC`,
      [myId, userId, userId, myId]
    );

    // Mark received messages as read
    await pool.query(
      'UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ? AND is_read = 0',
      [userId, myId]
    );

    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
};

// POST /api/messages — send a message (REST fallback, Socket.io is primary)
const sendMessage = async (req, res, next) => {
  try {
    const { receiver_id, content } = req.body;
    if (!receiver_id || !content?.trim()) {
      return res.status(400).json({ success: false, message: 'Receiver and content required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)',
      [req.user.id, receiver_id, content.trim()]
    );

    res.status(201).json({
      success: true,
      message: { id: result.insertId, sender_id: req.user.id, receiver_id, content: content.trim() },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/messages/conversations — list of chat partners with last message
const getConversations = async (req, res, next) => {
  try {
    const myId = req.user.id;

    const [conversations] = await pool.query(
      `SELECT DISTINCT
         ou.id, ou.name, ou.avatar, ou.role,
         (SELECT content FROM messages
          WHERE (sender_id = ? AND receiver_id = ou.id) OR (sender_id = ou.id AND receiver_id = ?)
          ORDER BY created_at DESC LIMIT 1) AS last_message,
         (SELECT created_at FROM messages
          WHERE (sender_id = ? AND receiver_id = ou.id) OR (sender_id = ou.id AND receiver_id = ?)
          ORDER BY created_at DESC LIMIT 1) AS last_message_time,
         (SELECT COUNT(*) FROM messages
          WHERE receiver_id = ? AND sender_id = ou.id AND is_read = 0) AS unread_count
       FROM messages m
       JOIN users ou ON ou.id = CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END
       WHERE m.sender_id = ? OR m.receiver_id = ?
       ORDER BY last_message_time DESC`,
      [myId, myId, myId, myId, myId, myId, myId, myId]
    );

    res.json({ success: true, data: conversations });
  } catch (err) {
    next(err);
  }
};

const getUserInfoForChat = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const [[user]] = await pool.query(
      'SELECT id, name, avatar, role FROM users WHERE id = ?',
      [userId]
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMessages, sendMessage, getConversations, getUserInfoForChat };
