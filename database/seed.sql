-- Seed Data for Counselling System
USE counselling_db;

-- Admin user (password: Admin@123)
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin', 'admin@counselling.com', '$2b$10$rBGivSMMYsCxPhF7j3MxIuw.JdGvKS/.FI8lPFCBvPM7SMBNpaTHK', 'admin');

-- Sample counsellors (password: Test@123 for all)
INSERT INTO users (name, email, password_hash, role, avatar) VALUES
('Dr. Priya Sharma', 'priya@counselling.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'counsellor', 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya'),
('Dr. Arjun Mehta', 'arjun@counselling.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'counsellor', 'https://api.dicebear.com/7.x/avataaars/svg?seed=arjun'),
('Dr. Kavya Nair', 'kavya@counselling.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'counsellor', 'https://api.dicebear.com/7.x/avataaars/svg?seed=kavya'),
('Dr. Rohit Verma', 'rohit@counselling.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'counsellor', 'https://api.dicebear.com/7.x/avataaars/svg?seed=rohit');

-- Sample student (password: Test@123)
INSERT INTO users (name, email, password_hash, role, avatar) VALUES
('Ravi Kumar', 'ravi@student.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'https://api.dicebear.com/7.x/avataaars/svg?seed=ravi');

-- Counsellor profiles
INSERT INTO counsellor_profiles (user_id, bio, specialization, experience_years, hourly_rate, rating, total_reviews, is_approved, availability) VALUES
(2, 'Experienced psychologist specializing in academic stress and anxiety management for students.',
 'Anxiety,Academic Stress,Depression', 8, 500.00, 4.8, 24, 1,
 '{"Mon":["09:00","10:00","11:00","14:00","15:00"],"Wed":["09:00","10:00","11:00"],"Fri":["14:00","15:00","16:00"]}'),

(3, 'Career counsellor helping students discover their true potential and navigate career decisions.',
 'Career Guidance,Goal Setting,Motivation', 5, 400.00, 4.6, 18, 1,
 '{"Tue":["10:00","11:00","12:00"],"Thu":["10:00","11:00","12:00"],"Sat":["09:00","10:00","11:00"]}'),

(4, 'Relationship and social skills coach helping students build healthy connections.',
 'Relationships,Social Skills,Self-Esteem', 6, 450.00, 4.9, 31, 1,
 '{"Mon":["14:00","15:00","16:00"],"Wed":["14:00","15:00","16:00"],"Fri":["09:00","10:00"]}'),

(5, 'Mindfulness and mental wellness expert with focus on holistic student development.',
 'Mindfulness,Stress Management,Wellness', 10, 600.00, 4.7, 42, 1,
 '{"Tue":["09:00","10:00","11:00","15:00"],"Thu":["09:00","10:00","11:00"],"Sat":["14:00","15:00"]}');

COMMIT;
