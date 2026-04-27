const pool = require('../config/db');

const setupSocket = (io) => {
  const onlineUsers = new Map(); // userId -> socketId

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User joins their personal room
    socket.on('user:join', (userId) => {
      socket.join(`user:${userId}`);
      onlineUsers.set(String(userId), socket.id);
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`👤 User ${userId} joined`);
    });

    // Send message
    socket.on('message:send', async ({ sender_id, receiver_id, content }) => {
      try {
        const [result] = await pool.query(
          'INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)',
          [sender_id, receiver_id, content]
        );

        const [[sender]] = await pool.query(
          'SELECT name, avatar FROM users WHERE id = ?', [sender_id]
        );

        const message = {
          id: result.insertId,
          sender_id,
          receiver_id,
          content,
          is_read: 0,
          created_at: new Date().toISOString(),
          sender_name: sender.name,
          sender_avatar: sender.avatar,
        };

        // Emit to both sender and receiver rooms
        io.to(`user:${receiver_id}`).emit('message:receive', message);
        io.to(`user:${sender_id}`).emit('message:receive', message);

        // Notification for receiver
        await pool.query(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [receiver_id, 'New Message', `${sender.name} sent you a message.`, 'message']
        );
      } catch (err) {
        console.error('Socket message error:', err.message);
        socket.emit('error', { message: 'Failed to send message.' });
      }
    });

    // Typing indicators
    socket.on('typing:start', ({ sender_id, receiver_id }) => {
      io.to(`user:${receiver_id}`).emit('typing:start', { sender_id });
    });

    socket.on('typing:stop', ({ sender_id, receiver_id }) => {
      io.to(`user:${receiver_id}`).emit('typing:stop', { sender_id });
    });

    // Mark messages as read
    socket.on('messages:read', async ({ reader_id, sender_id }) => {
      await pool.query(
        'UPDATE messages SET is_read = 1 WHERE receiver_id = ? AND sender_id = ?',
        [reader_id, sender_id]
      );
      io.to(`user:${sender_id}`).emit('messages:read', { reader_id });
    });

    socket.on('disconnect', () => {
      for (const [userId, sid] of onlineUsers.entries()) {
        if (sid === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`⚡ Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupSocket;
