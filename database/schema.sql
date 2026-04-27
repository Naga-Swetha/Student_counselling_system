-- ============================================================
-- Online Student Counselling System — MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS counselling_db;
USE counselling_db;

-- ─────────────────────────────────────────────────────────────
-- 1. USERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('student','counsellor','admin') NOT NULL DEFAULT 'student',
  avatar        VARCHAR(500)  DEFAULT NULL,
  phone         VARCHAR(20)   DEFAULT NULL,
  is_active     TINYINT(1)    NOT NULL DEFAULT 1,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────────────────────
-- 2. COUNSELLOR PROFILES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS counsellor_profiles (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id          INT UNSIGNED NOT NULL UNIQUE,
  bio              TEXT,
  specialization   VARCHAR(255),           -- comma-separated tags
  experience_years TINYINT UNSIGNED DEFAULT 0,
  hourly_rate      DECIMAL(8,2) DEFAULT 0,
  availability     JSON,                   -- { "Mon":["09:00","10:00",...], ... }
  rating           DECIMAL(3,2) DEFAULT 0.00,
  total_reviews    INT UNSIGNED DEFAULT 0,
  is_approved      TINYINT(1) DEFAULT 0,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────────────────────
-- 3. APPOINTMENTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id    INT UNSIGNED NOT NULL,
  counsellor_id INT UNSIGNED NOT NULL,
  date          DATE        NOT NULL,
  time_slot     VARCHAR(10) NOT NULL,       -- e.g. "10:00"
  status        ENUM('pending','accepted','rejected','completed','cancelled')
                NOT NULL DEFAULT 'pending',
  notes         TEXT        DEFAULT NULL,
  meeting_link  VARCHAR(500) DEFAULT NULL,
  created_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_apt_student    FOREIGN KEY (student_id)    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_apt_counsellor FOREIGN KEY (counsellor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────────────────────
-- 4. MESSAGES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sender_id   INT UNSIGNED NOT NULL,
  receiver_id INT UNSIGNED NOT NULL,
  content     TEXT        NOT NULL,
  is_read     TINYINT(1)  NOT NULL DEFAULT 0,
  created_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_sender   FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_conversation (sender_id, receiver_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────────────────────
-- 5. REVIEWS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id     INT UNSIGNED NOT NULL,
  counsellor_id  INT UNSIGNED NOT NULL,
  appointment_id INT UNSIGNED NOT NULL UNIQUE,
  rating         TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment        TEXT DEFAULT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rev_student     FOREIGN KEY (student_id)     REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rev_counsellor  FOREIGN KEY (counsellor_id)  REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rev_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────────────────────
-- 6. NOTIFICATIONS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  title      VARCHAR(255) NOT NULL,
  message    TEXT NOT NULL,
  type       ENUM('appointment','message','review','system') DEFAULT 'system',
  is_read    TINYINT(1) DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────────────────────
-- VIEWS (JOIN queries)
-- ─────────────────────────────────────────────────────────────

-- Counsellor directory view
CREATE OR REPLACE VIEW v_counsellors AS
SELECT
  u.id, u.name, u.email, u.avatar,
  cp.bio, cp.specialization, cp.experience_years,
  cp.hourly_rate, cp.rating, cp.total_reviews,
  cp.availability, cp.is_approved
FROM users u
JOIN counsellor_profiles cp ON cp.user_id = u.id
WHERE u.role = 'counsellor' AND u.is_active = 1;

-- Appointments with names
CREATE OR REPLACE VIEW v_appointments AS
SELECT
  a.*,
  s.name  AS student_name,  s.email AS student_email,  s.avatar AS student_avatar,
  c.name  AS counsellor_name, c.email AS counsellor_email, c.avatar AS counsellor_avatar
FROM appointments a
JOIN users s ON s.id = a.student_id
JOIN users c ON c.id = a.counsellor_id;

-- Reviews with user names
CREATE OR REPLACE VIEW v_reviews AS
SELECT
  r.*,
  s.name AS student_name, s.avatar AS student_avatar,
  c.name AS counsellor_name
FROM reviews r
JOIN users s ON s.id = r.student_id
JOIN users c ON c.id = r.counsellor_id;
