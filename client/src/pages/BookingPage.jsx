import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format, addDays, startOfToday, isBefore, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Clock, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StarRating from '../components/common/StarRating';
import { counsellorAPI, appointmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ALL_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function BookingPage() {
  const { counsellorId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [counsellor, setCounsellor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [calendarOffset, setCalendarOffset] = useState(0);
  const [success, setSuccess] = useState(false);

  const today = startOfToday();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i + calendarOffset));

  useEffect(() => {
    counsellorAPI.getById(counsellorId)
      .then((res) => setCounsellor(res.data.data))
      .catch(() => toast.error('Counsellor not found'))
      .finally(() => setLoading(false));
  }, [counsellorId]);

  useEffect(() => {
    if (!selectedDate) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    appointmentAPI.getBookedSlots(counsellorId, dateStr)
      .then((res) => setBookedSlots(res.data.data || []))
      .catch(() => {});
    setSelectedSlot(null);
  }, [selectedDate, counsellorId]);

  // Determine available slots from counsellor availability
  const getAvailableSlots = () => {
    if (!selectedDate || !counsellor?.availability) return ALL_SLOTS;
    let avail = counsellor.availability;
    if (typeof avail === 'string') { try { avail = JSON.parse(avail); } catch { return ALL_SLOTS; } }
    const dayName = DAYS[selectedDate.getDay()];
    return avail[dayName] || [];
  };

  const availableSlots = getAvailableSlots();

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) {
      toast.error('Please select a date and time slot.');
      return;
    }
    setBooking(true);
    try {
      await appointmentAPI.book({
        counsellor_id: counsellorId,
        date: format(selectedDate, 'yyyy-MM-dd'),
        time_slot: selectedSlot,
        notes,
      });
      setSuccess(true);
      toast.success('Appointment booked successfully! 🎉');
    } catch (err) {
      toast.error(err.message || 'Booking failed.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="page-container"><Sidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;
  if (!counsellor) return <div className="page-container"><Sidebar /><div className="flex-1 p-6"><p>Counsellor not found.</p></div></div>;

  if (success) {
    return (
      <div className="page-container">
        <Sidebar />
        <div className="main-content lg:pt-0 pt-16 flex items-center justify-center">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="glass-card p-10 text-center max-w-md mx-4">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={40} className="text-green-600" />
            </div>
            <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-white mb-2">Appointment Booked!</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Your session with <strong>{counsellor.name}</strong> on{' '}
              <strong>{format(selectedDate, 'MMM dd, yyyy')}</strong> at{' '}
              <strong>{selectedSlot}</strong> has been requested. The counsellor will confirm shortly.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('/student/appointments')} className="btn-primary">View Appointments</button>
              <button onClick={() => navigate('/student')} className="btn-secondary">Go to Dashboard</button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16">
        <div className="content-area">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Counsellor info card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6">
              <div className="flex items-center gap-4">
                <img src={counsellor.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${counsellor.id}`}
                  alt={counsellor.name} className="w-16 h-16 rounded-2xl" />
                <div className="flex-1">
                  <h1 className="font-display font-bold text-xl text-slate-800 dark:text-white">{counsellor.name}</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">{counsellor.specialization}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <StarRating rating={counsellor.rating} size={14} />
                    <span className="text-xs text-slate-500">({counsellor.total_reviews} reviews)</span>
                    <span className="text-sm font-semibold text-primary-600">₹{counsellor.hourly_rate}/hr</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Calendar */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                    <Calendar size={18} className="text-primary-500" /> Select Date
                  </h2>
                  <div className="flex gap-2">
                    <button onClick={() => setCalendarOffset(Math.max(0, calendarOffset - 7))} disabled={calendarOffset === 0}
                      className="btn-secondary py-1 px-2 disabled:opacity-40"><ChevronLeft size={14} /></button>
                    <button onClick={() => setCalendarOffset(calendarOffset + 7)}
                      className="btn-secondary py-1 px-2"><ChevronRight size={14} /></button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {['Su','Mo','Tu','We','Th','Fr','Sa'].map((d) => (
                    <div key={d} className="text-xs font-medium text-slate-400 py-1">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {days.map((day) => {
                    const isSelected = selectedDate && format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                    const isPast = isBefore(day, today);
                    const dayName = DAYS[day.getDay()];
                    let avail = counsellor.availability;
                    if (typeof avail === 'string') { try { avail = JSON.parse(avail); } catch { avail = {}; } }
                    const hasSlots = avail && avail[dayName]?.length > 0;

                    return (
                      <button key={format(day, 'yyyy-MM-dd')}
                        disabled={isPast || !hasSlots}
                        onClick={() => setSelectedDate(day)}
                        className={`aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-medium transition-all
                          ${isSelected ? 'bg-gradient-to-br from-primary-600 to-violet-600 text-white shadow-glow'
                            : isPast || !hasSlots ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600'}`}>
                        <span>{format(day, 'd')}</span>
                        {!isPast && hasSlots && !isSelected && (
                          <span className="w-1 h-1 rounded-full bg-green-400 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedDate && (
                  <div className="mt-3 p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                    <p className="text-xs text-primary-700 dark:text-primary-300 font-medium text-center">
                      Selected: {format(selectedDate, 'EEEE, MMM dd yyyy')}
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Time slots */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="glass-card p-6">
                <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                  <Clock size={18} className="text-primary-500" /> Select Time
                </h2>

                {!selectedDate ? (
                  <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                    <Calendar size={32} className="mb-2 opacity-40" />
                    <p className="text-sm">Select a date first</p>
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                    <AlertCircle size={32} className="mb-2 opacity-40" />
                    <p className="text-sm">No slots available on this day</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {availableSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = selectedSlot === slot;
                      return (
                        <button key={slot} disabled={isBooked}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-3 rounded-xl text-sm font-medium border transition-all ${isSelected
                            ? 'bg-gradient-to-r from-primary-600 to-violet-600 text-white border-transparent shadow-glow'
                            : isBooked
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 border-slate-200 dark:border-slate-700 cursor-not-allowed line-through'
                            : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:border-primary-400 hover:text-primary-600'}`}>
                          {slot}
                          {isBooked && <span className="text-xs block opacity-60">Booked</span>}
                        </button>
                      );
                    })}
                  </div>
                )}

                <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="input-field mt-4 text-sm" rows={3}
                  placeholder="Brief note about your concern (optional)..." />

                <button onClick={handleBook} disabled={!selectedDate || !selectedSlot || booking}
                  className="btn-primary w-full justify-center mt-4 py-3 disabled:opacity-50 disabled:cursor-not-allowed">
                  {booking ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Booking...</>
                    : <><CheckCircle size={18} /> Confirm Appointment</>}
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
