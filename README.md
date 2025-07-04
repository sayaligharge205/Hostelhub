# HostelHub

A simple student hostel management system.

## Features

- Student registration
- User login with session management
- Student dashboard
- Entry/Exit monitoring system with QR code scanning
- Admin panel for managing students and monitoring entry/exit logs
- Complaint management system with admin responses and status tracking
## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)

### Database Setup

1. Open MySQL terminal or MySQL Workbench
2. Run the SQL script to create the database and tables:
   ```
   mysql -u root -ppass < setup-db.sql
   ```

### Installation

1. Clone this repository
2. Install dependencies:
   ```
   npm install
   ```
3. Start the server:
   ```
   npm start
   ```
4. Open your browser and navigate to the URL shown in the console (usually `http://localhost:5501/homepage.html` or similar)

## Admin Access

The system comes with a default admin account:
- Username: `admin`
- Password: `admin123`

The admin panel allows you to:
- View all student records
- Monitor entry/exit logs
- Manage student complaints
- Search and filter student data
- View detailed information about student movements

## URL Format

All pages in this application use direct HTML file extensions in URLs:

- Homepage: `/homepage.html`
- Access instructions: `/access-instructions.html`
- Student login: `/login.html`
- Admin login: `/admin-login.html`
- Registration page: `/register.html`
- Student dashboard: `/home.html`
- Admin dashboard: `/admin-dashboard.html`
- Entry/Exit scan page: `/scan.html`
- QR code page: `/qr-code.html`
- Complaints page: `/complaints.html`

## Project Structure

- `app.js` - Main Node.js server file
- `public/` - Static files (HTML, CSS, JS)
  - `homepage.html` - Main landing page
  - `register.html` - Registration page
  - `login.html` - Student login page
  - `admin-login.html` - Admin login page
  - `home.html` - Student dashboard page
  - `admin-dashboard.html` - Admin dashboard page
  - `scan.html` - Entry/Exit scanning page
  - `qr-code.html` - Printable QR code page
  - `complaints.html` - Student complaints page
  - `access-instructions.html` - Mobile access instructions
  - `css/style.css` - Main stylesheet
  - `css/scan.css` - Entry/Exit page styles
  - `js/script.js` - Registration JavaScript
  - `js/login.js` - Login JavaScript
  - `js/home.js` - Home page JavaScript
  - `js/scan.js` - Entry/Exit page JavaScript
  - `js/admin-login.js` - Admin login JavaScript
  - `js/admin-dashboard.js` - Admin dashboard JavaScript
  - `js/complaints.js` - Complaints page JavaScript
- `setup-db.sql` - Database schema

## Database Structure

### Students Table

| Field              | Type           | Description                    |
|--------------------|----------------|--------------------------------|
| id                 | INT            | Auto-increment primary key     |
| first_name         | VARCHAR(50)    | Student's first name           |
| last_name          | VARCHAR(50)    | Student's last name            |
| email              | VARCHAR(100)   | Student's email address        |
| phone_number       | VARCHAR(20)    | Student's phone number         |
| gr_number          | VARCHAR(20)    | Student's GR number            |
| course             | VARCHAR(50)    | Student's course               |
| branch             | VARCHAR(50)    | Student's branch               |
| year               | VARCHAR(10)    | Student's year                 |
| parent_name        | VARCHAR(100)   | Parent's name                  |
| parent_phone       | VARCHAR(20)    | Parent's phone number          |
| parent_email       | VARCHAR(100)   | Parent's email address         |
| blood_group        | VARCHAR(5)     | Student's blood group          |
| permanent_address  | TEXT           | Student's permanent address    |
| username           | VARCHAR(50)    | Student's username (unique)    |
| password           | VARCHAR(100)   | Student's password             |
| status             | ENUM           | 'inHostel' or 'outHostel'      |
| created_at         | TIMESTAMP      | Record creation timestamp      |

### Entry_Exit_Logs Table

| Field                 | Type           | Description                    |
|-----------------------|----------------|--------------------------------|
| id                    | INT            | Auto-increment primary key     |
| student_id            | INT            | Foreign key to students table  |
| log_type              | ENUM           | 'entry' or 'exit'              |
| reason                | TEXT           | Reason for entry/exit          |
| expected_return_time  | DATETIME       | Expected return time (for exit)|
| destination           | VARCHAR(255)   | Destination (for exit)         |
| timestamp             | TIMESTAMP      | When the log was created       |

### Complaints Table

| Field           | Type           | Description                              |
|-----------------|----------------|------------------------------------------|
| id              | INT            | Auto-increment primary key               |
| student_id      | INT            | Foreign key to students table            |
| subject         | VARCHAR(100)   | Complaint subject/title                  |
| description     | TEXT           | Detailed description of the complaint    |
| status          | ENUM           | 'pending', 'reviewing', 'resolved', 'rejected' |
| admin_response  | TEXT           | Admin's response to the complaint        |
| created_at      | TIMESTAMP      | When the complaint was submitted         |
| updated_at      | TIMESTAMP      | When the complaint was last updated      |

## Authentication Flow

1. User registers with student details
2. User logs in with username and password
3. Server creates a session and stores user info
4. User is redirected to dashboard
5. Session is maintained with cookies
6. User can logout to end session

## Entry/Exit Monitoring System

1. A physical QR code is placed at the hostel gate (available at `/qr-code` endpoint)
2. Students scan the QR code using their mobile phones
3. After scanning, they select "Entry" or "Exit"
4. For entry: Students can provide a reason (optional)
5. For exit: Students must provide a reason, destination, and expected return time
6. Upon submission, a full-screen confirmation is shown that can be presented to the guard
7. The system updates the student's status and logs the entry/exit in the database

## Complaint Management System

1. Students can submit complaints through the complaints page
2. Each complaint includes a subject and detailed description
3. Complaints are initially set to 'pending' status
4. Administrators can view all complaints in the admin dashboard
5. Administrators can update the status to 'reviewing', 'resolved', or 'rejected'
6. Administrators can provide a response to each complaint
7. Students can view the status and admin response to their complaints

## System Requirements

For detailed software and hardware requirements, please see [REQUIREMENTS.md](REQUIREMENTS.md).

For a visual representation of the system requirements, open [requirements-diagram.html](requirements-diagram.html) in your web browser. 