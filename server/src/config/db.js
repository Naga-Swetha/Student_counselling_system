require('dotenv').config();
const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, '..', '..', 'counselling.db');

const db = new Database(DB_PATH);

// Enable WAL mode + foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Schema ───────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role        TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','counsellor','admin')),
    avatar      TEXT,
    phone       TEXT,
    is_active   INTEGER NOT NULL DEFAULT 1,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS counsellor_profiles (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id          INTEGER NOT NULL UNIQUE,
    bio              TEXT,
    specialization   TEXT,
    experience_years INTEGER DEFAULT 0,
    hourly_rate      REAL DEFAULT 0,
    availability     TEXT,
    rating           REAL DEFAULT 0,
    total_reviews    INTEGER DEFAULT 0,
    is_approved      INTEGER DEFAULT 0,
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at       TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id    INTEGER NOT NULL,
    counsellor_id INTEGER NOT NULL,
    date          TEXT NOT NULL,
    time_slot     TEXT NOT NULL,
    status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK(status IN ('pending','accepted','rejected','completed','cancelled')),
    notes         TEXT,
    meeting_link  TEXT,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (student_id)    REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (counsellor_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS messages (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id   INTEGER NOT NULL,
    receiver_id INTEGER NOT NULL,
    content     TEXT NOT NULL,
    is_read     INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id     INTEGER NOT NULL,
    counsellor_id  INTEGER NOT NULL,
    appointment_id INTEGER NOT NULL UNIQUE,
    rating         INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    comment        TEXT,
    created_at     TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (student_id)     REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (counsellor_id)  REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    title      TEXT NOT NULL,
    message    TEXT NOT NULL,
    type       TEXT DEFAULT 'system' CHECK(type IN ('appointment','message','review','system')),
    is_read    INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// ─── Seed (only if DB is empty) ───────────────────────────────
const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get();
if (userCount.c === 0) {
  console.log('🌱 Seeding database...');
  const pw = bcrypt.hashSync('password', 10);
  const adminPw = bcrypt.hashSync('Admin@123', 10);

  const insertUser = db.prepare(
    `INSERT INTO users (name, email, password_hash, role, avatar) VALUES (?, ?, ?, ?, ?)`
  );
  const insertProfile = db.prepare(
    `INSERT INTO counsellor_profiles
     (user_id, bio, specialization, experience_years, hourly_rate, rating, total_reviews, is_approved, availability)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const seed = db.transaction(() => {
    // Admin
    insertUser.run('Admin', 'admin@counselling.com', adminPw, 'admin',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=admin');

    // Counsellors
    const counsellors = [
      {
        name: 'Dr. Priya Sharma', email: 'priya@counselling.com',
        bio: 'Experienced psychologist specializing in academic stress and anxiety management for students.',
        spec: 'Anxiety,Academic Stress,Depression', exp: 8, rate: 500, rating: 4.8, reviews: 24,
        avail: JSON.stringify({ Mon: ['09:00','10:00','11:00','14:00','15:00'], Wed: ['09:00','10:00','11:00'], Fri: ['14:00','15:00','16:00'] }),
      },
      {
        name: 'Dr. Arjun Mehta', email: 'arjun@counselling.com',
        bio: 'Career counsellor helping students discover their true potential and navigate career decisions.',
        spec: 'Career Guidance,Goal Setting,Motivation', exp: 5, rate: 400, rating: 4.6, reviews: 18,
        avail: JSON.stringify({ Tue: ['10:00','11:00','12:00'], Thu: ['10:00','11:00','12:00'], Sat: ['09:00','10:00','11:00'] }),
      },
      {
        name: 'Dr. Kavya Nair', email: 'kavya@counselling.com',
        bio: 'Relationship and social skills coach helping students build healthy connections.',
        spec: 'Relationships,Social Skills,Self-Esteem', exp: 6, rate: 450, rating: 4.9, reviews: 31,
        avail: JSON.stringify({ Mon: ['14:00','15:00','16:00'], Wed: ['14:00','15:00','16:00'], Fri: ['09:00','10:00'] }),
      },
      {
        name: 'Dr. Rohit Verma', email: 'rohit@counselling.com',
        bio: 'Mindfulness and mental wellness expert with focus on holistic student development.',
        spec: 'Mindfulness,Stress Management,Wellness', exp: 10, rate: 600, rating: 4.7, reviews: 42,
        avail: JSON.stringify({ Tue: ['09:00','10:00','11:00','15:00'], Thu: ['09:00','10:00','11:00'], Sat: ['14:00','15:00'] }),
      },
    ];

    for (const c of counsellors) {
      const r = insertUser.run(
        c.name, c.email, pw, 'counsellor',
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.email)}`
      );
      insertProfile.run(r.lastInsertRowid, c.bio, c.spec, c.exp, c.rate, c.rating, c.reviews, 1, c.avail);
    }

    // Student
    insertUser.run('Ravi Kumar', 'ravi@student.com', pw, 'student',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=ravi');
  });

  seed();
  console.log('✅ Database seeded successfully!');
}

// ─── mysql2-compatible pool interface ────────────────────────
const pool = {
  query: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(sql);
        const upper = sql.trim().toUpperCase();
        const isSelect = upper.startsWith('SELECT') || upper.startsWith('PRAGMA') || upper.startsWith('WITH');

        if (isSelect) {
          const rows = stmt.all(params);
          resolve([rows, []]);
        } else {
          const result = stmt.run(params);
          resolve([{ insertId: result.lastInsertRowid, affectedRows: result.changes }, []]);
        }
      } catch (err) {
        reject(err);
      }
    });
  },
  // Compatibility shim
  getConnection: () => Promise.resolve({ release: () => {} }),
};

console.log(`✅ SQLite database ready at: ${DB_PATH}`);

module.exports = pool;
