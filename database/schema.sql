
-- Create database
CREATE DATABASE IF NOT EXISTS student_management;

-- Select database
USE student_management;

-- Create students table
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(20),
    course VARCHAR(100) NOT NULL,
    semester INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample student records
INSERT IGNORE INTO students
(name, email, phone, course, semester)
VALUES
('Rahul Sharma', 'rahul@example.com', '9876543210', 'B.Tech CSE', 3),
('Aman Verma', 'aman@example.com', '9876543211', 'B.Tech AI & ML', 3),
('Priya Singh', 'priya@example.com', '9876543212', 'BCA', 2),
('Rohit Kumar', 'rohit@example.com', '9876543213', 'B.Tech CSE', 4),
('Sneha Gupta', 'sneha@example.com', '9876543214', 'BBA', 2);

-- Display all students
SELECT * FROM students