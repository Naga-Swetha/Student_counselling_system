import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user || !token) return;

    const socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('user:join', user.id);
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('users:online', (users) => setOnlineUsers(users.map(String)));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [user, token]);

  const sendMessage = (data) => socketRef.current?.emit('message:send', data);
  const onMessage = (cb) => socketRef.current?.on('message:receive', cb);
  const offMessage = (cb) => socketRef.current?.off('message:receive', cb);
  const emitTyping = (data) => socketRef.current?.emit('typing:start', data);
  const emitStopTyping = (data) => socketRef.current?.emit('typing:stop', data);
  const onTyping = (cb) => socketRef.current?.on('typing:start', cb);
  const offTyping = (cb) => socketRef.current?.off('typing:start', cb);
  const onTypingStop = (cb) => socketRef.current?.on('typing:stop', cb);
  const offTypingStop = (cb) => socketRef.current?.off('typing:stop', cb);

  const isOnline = (userId) => onlineUsers.includes(String(userId));

  return (
    <SocketContext.Provider value={{
      socket: socketRef.current, connected, onlineUsers, isOnline,
      sendMessage, onMessage, offMessage,
      emitTyping, emitStopTyping, onTyping, offTyping, onTypingStop, offTypingStop,
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
