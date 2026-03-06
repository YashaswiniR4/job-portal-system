-- Job Portal System Database Schema
-- Create Database
CREATE DATABASE IF NOT EXISTS job_portal;
USE job_portal;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'employer', 'candidate') NOT NULL DEFAULT 'candidate',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Jobs Table
CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description LONGTEXT NOT NULL,
  company VARCHAR(150) NOT NULL,
  salary VARCHAR(50) NOT NULL,
  location VARCHAR(100) NOT NULL,
  job_type VARCHAR(50) NOT NULL COMMENT 'Full-time, Part-time, Contract, etc.',
  skills_required VARCHAR(500) NOT NULL,
  experience_level VARCHAR(50) NOT NULL COMMENT 'Entry, Mid, Senior',
  status ENUM('pending', 'approved') NOT NULL DEFAULT 'pending',
  employer_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_status (status),
  INDEX idx_employer_id (employer_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Applications Table
CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  candidate_id INT NOT NULL,
  resume LONGTEXT NOT NULL,
  cover_letter LONGTEXT NOT NULL,
  status ENUM('pending', 'accepted', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_application (job_id, candidate_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@jobportal.com', '$2a$10$3zqFx9eLFJlI/yDQpIzq0eYZTXLQx7/5lKDKhLJqr5KDvAzlOzrJ6', 'admin');

-- Insert sample employer (password: employer123)
INSERT INTO users (name, email, password, role) VALUES 
('Tech Solutions Inc', 'employer@techsolutions.com', '$2a$10$VgWzSiXzVhjLI/Ql2Pc6uutBkSF9u2KfOzRQb2YLz/1HZKhJh.jK.', 'employer');

-- Insert sample candidate (password: candidate123)
INSERT INTO users (name, email, password, role) VALUES 
('John Doe', 'candidate@email.com', '$2a$10$WzPVx/8F0P9HEKSqV8Qy6u3HQLgzHdE76QwJ3Lqbr5mY0U7RzXrVW', 'candidate');
