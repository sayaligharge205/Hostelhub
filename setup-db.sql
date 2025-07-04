-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS hostelhub;

-- Use the database
USE hostelhub;

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  gr_number VARCHAR(20) NOT NULL,
  course VARCHAR(50) NOT NULL,
  branch VARCHAR(50) NOT NULL,
  year VARCHAR(10) NOT NULL,
  parent_name VARCHAR(100) NOT NULL,
  parent_phone VARCHAR(20) NOT NULL,
  parent_email VARCHAR(100),
  blood_group VARCHAR(5) NOT NULL,
  permanent_address TEXT NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  status ENUM('inHostel', 'outHostel') DEFAULT 'outHostel',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create entry_exit_logs table
CREATE TABLE IF NOT EXISTS entry_exit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  log_type ENUM('entry', 'exit') NOT NULL,
  reason TEXT,
  expected_return_time DATETIME,
  destination VARCHAR(255),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Create admin table
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user (username: admin, password: sayali@123)
INSERT INTO admins (username, password, name, email)
VALUES ('admin', 'sayali@123', 'Administrator', 'admin@hostelhub.com');

-- Create complaints table
CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('pending', 'reviewing', 'resolved', 'rejected') DEFAULT 'pending',
  admin_response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Create roommate_preferences table
CREATE TABLE IF NOT EXISTS roommate_preferences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  sleep_time ENUM('early', 'late', 'varies') NOT NULL,
  wake_time ENUM('early', 'late', 'varies') NOT NULL,
  cleanliness ENUM('very_neat', 'neat', 'moderate', 'messy') NOT NULL,
  study_habits ENUM('quiet', 'with_music', 'group_study', 'varies') NOT NULL,
  hobbies TEXT NOT NULL,
  food_preferences TEXT,
  smoking BOOLEAN DEFAULT FALSE,
  drinking BOOLEAN DEFAULT FALSE,
  guests_comfort ENUM('often', 'sometimes', 'rarely') NOT NULL,
  bio TEXT,
  is_looking_for_roommate BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Create nearby_locations table
CREATE TABLE IF NOT EXISTS nearby_locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL,
    location_type VARCHAR(50) NOT NULL,
    map_link VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add sample locations
INSERT INTO nearby_locations (location_name, location_type, map_link) VALUES 
('Star Cafe', 'cafe', 'https://maps.app.goo.gl/cg5Tu2Fce6i7CkFZA'),
('Central Market', 'market', 'https://maps.app.goo.gl/cg5Tu2Fce6i7CkFZA');

-- Create notices table
CREATE TABLE IF NOT EXISTS notices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  image_path VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id)
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  category ENUM('hostel_facilities', 'food_quality', 'staff_behavior', 'cleanliness', 'safety', 'overall', 'other') NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comments TEXT NOT NULL,
  admin_response TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  status ENUM('pending', 'reviewed', 'addressed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
); 