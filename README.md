# CounselLink — Online Student Counselling System

> 🎓 A production-grade full-stack platform connecting students with expert counsellors. Built with React + Vite + Tailwind (frontend) and Node.js + Express + MySQL + Socket.io (backend).

---

## 🗂️ Project Structure

```
online-student-counselling-system/
├── client/          # React + Vite frontend (port 5173)
├── server/          # Node.js + Express backend (port 5000)
└── database/        # MySQL schema & seed data
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MySQL 8.0+
- npm

### 1. Clone & Install

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Setup MySQL Database

```sql
-- Run these in MySQL Workbench or CLI:
mysql -u root -p < database/schema.sql
mysql -u root -p counselling_db < database/seed.sql
```

### 3. Configure Server

```bash
# Copy example env
cd server
cp .env.example .env

# Edit .env — update DB_PASSWORD and optionally EMAIL settings
```

Key `.env` variables:
```
DB_PASSWORD=your_mysql_password
JWT_SECRET=change_this_in_production
CLIENT_URL=http://localhost:5173
```

### 4. Run

Open two terminals:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# ✅ Server running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# ✅ App running on http://localhost:5173
```

---

## 🔐 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Student | ravi@student.com | password |
| Counsellor | priya@counselling.com | password |
| Admin | admin@counselling.com | password |

> **Tip:** On the login page, click the "Quick Demo Login" buttons to auto-fill.

---

## 🌟 Features

### Student
- 🏠 Dashboard with stats, recent sessions, AI picks
- 🔍 Browse & filter approved counsellors (search, specialization tags)
- 📅 Book appointments with calendar + time-slot picker
- 💬 Real-time chat (Socket.io, WhatsApp-style UI)
- 🤖 AI-based counsellor recommendations
- ⭐ Rate & review completed sessions
- 👁️ Track all appointments with status

### Counsellor
- 📊 Dashboard with pending request management
- ✅ Accept / Reject appointment requests
- 📝 Full profile editor with availability grid
- 💬 Real-time chat with students
- 📋 View all appointments with status filters

### Admin
- 📈 Analytics dashboard (bar chart + pie chart + top counsellors)
- 👥 User management (activate / deactivate)
- 🛡️ Approve pending counsellors
- 📋 View all system appointments

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS v3 |
| Animation | Framer Motion |
| Forms | React Hook Form |
| Icons | Lucide React |
| Charts | Recharts |
| HTTP Client | Axios |
| Backend | Node.js + Express 5 |
| Database | MySQL 8 (mysql2 driver) |
| Auth | JWT + bcryptjs |
| Real-time | Socket.io |
| Email | Nodemailer |
| Date utils | date-fns |

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | – | Register |
| POST | `/api/auth/login` | – | Login |
| GET | `/api/auth/me` | All | Current user |
| GET | `/api/counsellors` | Auth | List counsellors |
| GET | `/api/counsellors/recommendations` | Auth | AI picks |
| PUT | `/api/counsellors/profile` | Counsellor | Update profile |
| POST | `/api/appointments` | Student | Book session |
| GET | `/api/appointments` | Auth | My appointments |
| PATCH | `/api/appointments/:id/status` | Auth | Update status |
| GET | `/api/messages/conversations` | Auth | Chat list |
| GET | `/api/messages/:userId` | Auth | Message history |
| POST | `/api/reviews` | Student | Submit review |
| GET | `/api/admin/analytics` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | All users |
| PATCH | `/api/admin/counsellors/:id/approve` | Admin | Approve |

---

## 🗄️ Database Schema

```
users                counsellor_profiles
  id (PK)              id (PK)
  name                 user_id (FK → users)
  email (unique)       bio
  password_hash        specialization
  role                 experience_years
  avatar               hourly_rate
  is_active            availability (JSON)
  created_at           rating
                       total_reviews
                       is_approved

appointments         messages             reviews
  id (PK)              id (PK)              id (PK)
  student_id (FK)      sender_id (FK)       student_id (FK)
  counsellor_id (FK)   receiver_id (FK)     counsellor_id (FK)
  date                 content              appointment_id (FK)
  time_slot            is_read              rating (1-5)
  status               created_at           comment
  notes                                     created_at
  meeting_link
```

---

## 🎨 UI Features

- ✨ Premium SaaS design with glassmorphism cards
- 🌙 Dark / Light mode with OS preference detection
- 📱 Fully responsive (mobile sidebar drawer)
- 🎞️ Smooth Framer Motion animations throughout
- 💬 WhatsApp-style chat with typing indicators
- 📅 Google Calendar-inspired booking UI
- 🤖 AI recommendation with match scores

---

## 📧 Email Notifications (Optional)

To enable email notifications, configure Gmail SMTP in `.env`:

```
EMAIL_USER=your.gmail@gmail.com
EMAIL_PASS=your_16char_app_password  # Google → Security → App passwords
EMAIL_FROM=CounselLink <your.gmail@gmail.com>
```

Without this, emails are skipped gracefully (logged to console).

---

## 🚀 Production Deployment

### Frontend (Vercel)
```bash
cd client
npm run build  # outputs to dist/
# Deploy dist/ to Vercel
```

### Backend (Railway / Render / EC2)
```bash
cd server
NODE_ENV=production npm start
```

Set environment variables in your hosting dashboard.

---

> Built with ❤️ for students who need support.
