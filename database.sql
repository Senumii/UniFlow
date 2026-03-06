-- UniFlow - University Academic Management System
-- MySQL schema and sample data

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table: users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `role` enum('student','lecturer','admin') NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: students
-- ----------------------------
DROP TABLE IF EXISTS `students`;
CREATE TABLE `students` (
  `id` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `enrollment_date` date DEFAULT NULL,
  `program` varchar(150) DEFAULT NULL,
  `student_number` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `students_user_fk` FOREIGN KEY (`id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: lecturers
-- ----------------------------
DROP TABLE IF EXISTS `lecturers`;
CREATE TABLE `lecturers` (
  `id` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `department` varchar(100) DEFAULT NULL,
  `staff_number` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `lecturers_user_fk` FOREIGN KEY (`id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: rooms
-- ----------------------------
DROP TABLE IF EXISTS `rooms`;
CREATE TABLE `rooms` (
  `id` varchar(20) NOT NULL,
  `name` varchar(50) NOT NULL,
  `building` varchar(100) DEFAULT NULL,
  `capacity` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: courses
-- ----------------------------
DROP TABLE IF EXISTS `courses`;
CREATE TABLE `courses` (
  `code` varchar(20) NOT NULL,
  `name` varchar(150) NOT NULL,
  `credits` int DEFAULT NULL,
  `lecturer_id` varchar(20) DEFAULT NULL,
  `room_id` varchar(20) DEFAULT NULL,
  `schedule` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`code`),
  KEY `courses_lecturer_fk` (`lecturer_id`),
  KEY `courses_room_fk` (`room_id`),
  CONSTRAINT `courses_lecturer_fk` FOREIGN KEY (`lecturer_id`) REFERENCES `lecturers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `courses_room_fk` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: timetable
-- ----------------------------
DROP TABLE IF EXISTS `timetable`;
CREATE TABLE `timetable` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `course_code` varchar(20) DEFAULT NULL,
  `semester` varchar(50) DEFAULT NULL,
  `academic_year` varchar(20) DEFAULT NULL,
  `day_of_week` varchar(10) DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `room_id` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `timetable_course_fk` (`course_code`),
  KEY `timetable_room_fk` (`room_id`),
  CONSTRAINT `timetable_course_fk` FOREIGN KEY (`course_code`) REFERENCES `courses` (`code`) ON DELETE CASCADE,
  CONSTRAINT `timetable_room_fk` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: requests
-- ----------------------------
DROP TABLE IF EXISTS `requests`;
CREATE TABLE `requests` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `student_id` varchar(20) NOT NULL,
  `type` enum('timetable_issue','exam_related','result_grade_inquiry','attendance_problem','assignment_related','payment_financial','other_request') NOT NULL,
  `description` text,
  `priority` enum('urgent','medium','non_urgent') NOT NULL,
  `status` enum('pending','in_review','approved','rejected','completed') DEFAULT 'pending',
  `created_at` date DEFAULT (CURRENT_DATE),
  PRIMARY KEY (`id`),
  KEY `requests_student_fk` (`student_id`),
  CONSTRAINT `requests_student_fk` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: request_replies
-- ----------------------------
DROP TABLE IF EXISTS `request_replies`;
CREATE TABLE `request_replies` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `request_id` int unsigned NOT NULL,
  `reply_text` text NOT NULL,
  `reply_date` date DEFAULT (CURRENT_DATE),
  `admin_id` varchar(20) DEFAULT NULL,
  `admin_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `request_replies_request_fk` (`request_id`),
  CONSTRAINT `request_replies_request_fk` FOREIGN KEY (`request_id`) REFERENCES `requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: lecturer_availability
-- ----------------------------
DROP TABLE IF EXISTS `lecturer_availability`;
CREATE TABLE `lecturer_availability` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lecturer_id` varchar(20) NOT NULL,
  `day_of_week` varchar(10) NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `semester` varchar(50) DEFAULT NULL,
  `academic_year` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `avail_lecturer_fk` (`lecturer_id`),
  CONSTRAINT `avail_lecturer_fk` FOREIGN KEY (`lecturer_id`) REFERENCES `lecturers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table: payments
-- ----------------------------
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `student_id` varchar(20) NOT NULL,
  `type` enum('tuition','fee','other') NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` enum('pending','paid','overdue') DEFAULT 'pending',
  `due_date` date DEFAULT NULL,
  `paid_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `payments_student_fk` (`student_id`),
  CONSTRAINT `payments_student_fk` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------
-- Sample data: users
-- ----------------------------
INSERT INTO `users` (`id`, `name`, `role`, `password_hash`, `active`) VALUES
('STU001', 'Senuri Perera', 'student', NULL, 1),
('STU002', 'Nethmi Jayasinghe', 'student', NULL, 1),
('LEC001', 'Dr. Kasun Silva', 'lecturer', NULL, 1),
('LEC002', 'Ms. Thilini Fernando', 'lecturer', NULL, 1),
('ADM001', 'Admin UOC', 'admin', NULL, 1);

-- ----------------------------
-- Sample data: students
-- ----------------------------
INSERT INTO `students` (`id`, `name`, `date_of_birth`, `enrollment_date`, `program`, `student_number`) VALUES
('STU001', 'Senuri Perera', '2002-05-15', '2021-09-01', 'BSc Computer Science', 'S2021001'),
('STU002', 'Nethmi Jayasinghe', '2003-01-22', '2022-09-01', 'BSc Mathematics', 'S2022002');

-- ----------------------------
-- Sample data: lecturers
-- ----------------------------
INSERT INTO `lecturers` (`id`, `name`, `department`, `staff_number`) VALUES
('LEC001', 'Dr. Kasun Silva', 'Computer Science', 'LEC001'),
('LEC002', 'Ms. Thilini Fernando', 'Mathematics', 'LEC002');

-- ----------------------------
-- Sample data: rooms
-- ----------------------------
INSERT INTO `rooms` (`id`, `name`, `building`, `capacity`) VALUES
('r1', 'Room 101', 'Main Building', 50),
('r2', 'Room 102', 'Main Building', 40),
('r3', 'Room 201', 'Science Block', 60),
('r4', 'Room 202', 'Science Block', 45);

-- ----------------------------
-- Sample data: courses
-- ----------------------------
INSERT INTO `courses` (`code`, `name`, `credits`, `lecturer_id`, `room_id`, `schedule`) VALUES
('CS101', 'Introduction to Programming', 3, 'LEC001', 'r1', 'Mon 10:00-12:00'),
('CS201', 'Data Structures', 4, 'LEC001', 'r2', 'Wed 14:00-16:00'),
('MATH101', 'Calculus I', 3, 'LEC002', 'r3', 'Tue 09:00-11:00');

-- ----------------------------
-- Sample data: requests (with mixed statuses)
-- ----------------------------
INSERT INTO `requests` (`id`, `student_id`, `type`, `description`, `priority`, `status`, `created_at`) VALUES
(1, 'STU001', 'timetable_issue', 'Schedule conflict between CS101 and MATH101', 'medium', 'in_review', '2024-01-15'),
(2, 'STU002', 'result_grade_inquiry', 'Inquiry about MATH101 final grade', 'medium', 'pending', '2024-01-16'),
(3, 'STU001', 'other_request', 'Request for enrollment letter', 'non_urgent', 'completed', '2024-01-10');

-- ----------------------------
-- Sample data: request_replies
-- ----------------------------
INSERT INTO `request_replies` (`id`, `request_id`, `reply_text`, `reply_date`, `admin_id`, `admin_name`) VALUES
(1, 1, 'We are checking the timetable. We will assign an alternative slot soon.', '2024-01-16', 'ADM001', 'Admin UOC'),
(2, 3, 'Your enrollment letter has been sent to the registry. You can collect it from the office.', '2024-01-12', 'ADM001', 'Admin UOC');

-- ----------------------------
-- Sample data: lecturer_availability (optional – for timetable generation)
-- ----------------------------
INSERT INTO `lecturer_availability` (`lecturer_id`, `day_of_week`, `start_time`, `end_time`, `semester`, `academic_year`) VALUES
('LEC001', 'Mon', '10:00', '12:00', 'Fall 2024', '2024-2025'),
('LEC001', 'Wed', '14:00', '16:00', 'Fall 2024', '2024-2025'),
('LEC002', 'Tue', '09:00', '11:00', 'Fall 2024', '2024-2025');

-- ----------------------------
-- Sample data: payments
-- ----------------------------
INSERT INTO `payments` (`student_id`, `type`, `amount`, `status`, `due_date`, `paid_date`) VALUES
('STU001', 'tuition', 75000.00, 'paid', '2024-01-15', '2024-01-10'),
('STU001', 'fee', 5000.00, 'pending', '2024-02-01', NULL),
('STU002', 'tuition', 75000.00, 'pending', '2024-02-01', NULL);
