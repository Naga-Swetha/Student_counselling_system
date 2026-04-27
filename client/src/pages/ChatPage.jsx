import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { Send, Phone, Video, MoreVertical, ArrowLeft, Search, Circle } from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { chatAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { userId: targetUserIdParam } = useParams();
  const { user } = useAuth();
  const { socket, connected, sendMessage, emitTyping, emitStopTyping, isOnline } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [convsLoading, setConvsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimer = useRef(null);

  // Load conversations
  useEffect(() => {
    chatAPI.getConversations()
      .then((res) => setConversations(res.data.data || []))
      .finally(() => setConvsLoading(false));
  }, []);

  // If URL has userId, open that conversation
  useEffect(() => {
    if (!targetUserIdParam || convsLoading) return;
    if (activeUser && String(activeUser.id) === String(targetUserIdParam)) return;

    const found = conversations.find((c) => String(c.id) === String(targetUserIdParam));
    if (found) {
      openConversation(found);
    } else {
      chatAPI.getUserForChat(targetUserIdParam)
        .then((res) => {
          const usr = res.data.data;
          const newConv = {
            id: usr.id,
            name: usr.name,
            avatar: usr.avatar,
            role: usr.role,
            last_message: null,
            last_message_time: null,
            unread_count: 0
          };
          setConversations(prev => {
            if (prev.find(c => String(c.id) === String(usr.id))) return prev;
            return [newConv, ...prev];
          });
          openConversation(newConv);
        })
        .catch(() => toast.error('Unable to start conversation.'));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetUserIdParam, convsLoading]);

  const openConversation = async (convUser) => {
    setActiveUser(convUser);
    setLoading(true);
    try {
      const res = await chatAPI.getMessages(convUser.id);
      setMessages(res.data.data || []);
    } catch {
      toast.error('Failed to load messages.');
    } finally {
      setLoading(false);
    }
  };

  // Real-time message listener
  useEffect(() => {
    if (!socket || !connected) return;

    const handleMsg = (msg) => {
      if (!activeUser) return;
      const inConversation = (msg.sender_id === user.id && msg.receiver_id === activeUser.id)
        || (msg.sender_id === activeUser.id && msg.receiver_id === user.id);
      if (inConversation) {
        setMessages((prev) => {
          if (prev.find((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    };
    
    socket.on('message:receive', handleMsg);
    return () => socket.off('message:receive', handleMsg);
  }, [socket, connected, activeUser, user]);

  // Typing
  useEffect(() => {
    if (!socket || !connected) return;

    const handleTyping = ({ sender_id }) => {
      if (activeUser && sender_id === activeUser.id) setIsTyping(true);
    };
    const handleStop = ({ sender_id }) => {
      if (activeUser && sender_id === activeUser.id) setIsTyping(false);
    };
    
    socket.on('typing:start', handleTyping);
    socket.on('typing:stop', handleStop);
    
    return () => { 
      socket.off('typing:start', handleTyping); 
      socket.off('typing:stop', handleStop); 
    };
  }, [socket, connected, activeUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() || !activeUser) return;
    const content = input.trim();
    setInput('');
    sendMessage({ sender_id: user.id, receiver_id: activeUser.id, content });
    clearTimeout(typingTimer.current);
    emitStopTyping({ sender_id: user.id, receiver_id: activeUser.id });
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    emitTyping({ sender_id: user.id, receiver_id: activeUser?.id });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      emitStopTyping({ sender_id: user.id, receiver_id: activeUser?.id });
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const filteredConversations = conversations.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16 flex overflow-hidden" style={{ height: '100vh' }}>
        {/* Conversations List */}
        <div className={`flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col w-full lg:w-80 ${activeUser ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display font-bold text-lg text-slate-800 dark:text-white">Messages</h2>
            <div className="relative mt-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-8 py-2 text-sm" 
                placeholder="Search conversations..." 
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {convsLoading ? <LoadingSpinner size="sm" /> : conversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <p className="text-sm">No conversations yet.</p>
                <p className="text-xs mt-1">Book a session to start chatting.</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <p className="text-sm">No matches found.</p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <motion.button key={conv.id} whileHover={{ backgroundColor: 'rgba(59,130,246,0.05)' }}
                  onClick={() => openConversation(conv)}
                  className={`w-full p-4 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 transition-colors text-left ${activeUser?.id === conv.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
                  <div className="relative flex-shrink-0">
                    <img src={conv.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${conv.id}`}
                      alt={conv.name} className="w-11 h-11 rounded-xl" />
                    {isOnline(conv.id) && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-white dark:border-slate-900" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{conv.name}</p>
                      <span className="text-xs text-slate-400 flex-shrink-0">
                        {conv.last_message_time ? format(new Date(conv.last_message_time), 'HH:mm') : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{conv.last_message || 'Start a conversation'}</p>
                    {conv.unread_count > 0 && (
                      <span className="mt-1 inline-block bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{conv.unread_count}</span>
                    )}
                  </div>
                </motion.button>
              ))
            )}
          </div>
        </div>

        {/* Chat window */}
        <div className={`flex-1 flex flex-col ${!activeUser ? 'hidden lg:flex' : 'flex'}`}>
          {!activeUser ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-3">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <Send size={32} className="opacity-40" />
              </div>
              <p className="text-base font-medium">Select a conversation</p>
              <p className="text-sm">Choose from the left to start messaging</p>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <button onClick={() => setActiveUser(null)} className="lg:hidden btn-ghost p-1">
                  <ArrowLeft size={20} />
                </button>
                <div className="relative">
                  <img src={activeUser.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeUser.id}`}
                    alt={activeUser.name} className="w-10 h-10 rounded-xl" />
                  {isOnline(activeUser.id) && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-white dark:border-slate-900" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800 dark:text-white text-sm">{activeUser.name}</p>
                  <p className="text-xs text-slate-500">
                    {isOnline(activeUser.id) ? <span className="text-green-500">Online</span> : 'Offline'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost p-2 rounded-lg text-slate-500"><Phone size={18} /></button>
                  <button className="btn-ghost p-2 rounded-lg text-slate-500"><Video size={18} /></button>
                  <button className="btn-ghost p-2 rounded-lg text-slate-500"><MoreVertical size={18} /></button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-dark-900">
                {loading ? <LoadingSpinner /> : messages.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <p className="text-sm">No messages yet. Say hello! 👋</p>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, i) => {
                      const isMine = msg.sender_id === user.id;
                      const showDate = i === 0 || format(new Date(messages[i - 1].created_at), 'yyyy-MM-dd') !== format(new Date(msg.created_at), 'yyyy-MM-dd');
                      return (
                        <div key={msg.id}>
                          {showDate && (
                            <div className="flex items-center gap-3 my-4">
                              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                              <span className="text-xs text-slate-400 px-2">{format(new Date(msg.created_at), 'MMM dd, yyyy')}</span>
                              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                            </div>
                          )}
                          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            className={`flex ${isMine ? 'justify-end' : 'justify-start'} gap-2`}>
                            {!isMine && (
                              <img src={activeUser.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeUser.id}`}
                                className="w-7 h-7 rounded-lg self-end flex-shrink-0" alt="" />
                            )}
                            <div>
                              <div className={isMine ? 'msg-sent' : 'msg-received'}>
                                <p className="text-sm leading-relaxed">{msg.content}</p>
                              </div>
                              <p className={`text-xs text-slate-400 mt-1 ${isMine ? 'text-right' : 'text-left'}`}>
                                {format(new Date(msg.created_at), 'HH:mm')}
                              </p>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}
                    {isTyping && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                        <img src={activeUser.avatar} className="w-7 h-7 rounded-lg" alt="" />
                        <div className="msg-received flex items-center gap-1 py-3 px-4">
                          {[0, 1, 2].map((i) => (
                            <motion.div key={i} animate={{ y: [0, -4, 0] }}
                              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                              className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500" />
                          ))}
                        </div>
                      </motion.div>
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input */}
              <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-end gap-3">
                  <textarea value={input} onChange={handleInputChange} onKeyDown={handleKeyDown}
                    rows={1}
                    placeholder="Type a message..."
                    className="input-field flex-1 resize-none max-h-28 py-3 text-sm"
                    style={{ minHeight: 46 }} />
                  <motion.button onClick={handleSend} disabled={!input.trim()}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary p-3 rounded-xl disabled:opacity-50 flex-shrink-0">
                    <Send size={18} />
                  </motion.button>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">Press Enter to send, Shift+Enter for new line</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
