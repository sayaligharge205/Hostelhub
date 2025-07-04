const http = require('http');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');
const querystring = require('querystring');
const crypto = require('crypto');
const os = require('os');
const nodemailer = require('nodemailer');
const formidable = require('formidable');
const url = require('url');
const cookie = require('cookie');

// Setup nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'harsh264patil@gmail.com',
    pass: 'acoetmjyxyughhmb'  // Use an app password for better security
  }
});

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
const publicUploadsDir = path.join(__dirname, 'public', 'uploads');

if (!fs.existsSync(uploadsDir)) {
  console.log('Creating uploads directory at:', uploadsDir);
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(publicUploadsDir)) {
  fs.mkdirSync(publicUploadsDir, { recursive: true });
  console.log('Created public uploads directory');
}

// Function to send email to parent
async function sendEmailToParent(studentId, subject, messageBody) {
  try {
    // Get student and parent details from database
    const [student] = await new Promise((resolve, reject) => {
      db.query(
        'SELECT first_name, last_name, parent_name, parent_email FROM students WHERE id = ?',
        [studentId],
        (err, results) => {
          if (err) reject(err);
          else resolve(results);
        }
      );
    });
    
    // If no parent email, log and return
    if (!student || !student.parent_email) {
      console.log(`No parent email found for student ID ${studentId}`);
      return false;
    }
    
    // Email options
    const mailOptions = {
      from: 'HostelHub Notifications <hostelhub.notifications@gmail.com>',
      to: student.parent_email,
      subject: subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #4CAF50; text-align: center; border-bottom: 1px solid #eee; padding-bottom: 10px;">HostelHub Notification</h2>
          <p>Dear ${student.parent_name},</p>
          <p>${messageBody}</p>
          <p>Regards,<br>HostelHub Administration</p>
        </div>
      `
    };
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to parent of student ${studentId}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('Error sending email to parent:', error);
    return false;
  }
}

// Get server IP address
function getServerIP() {
  const networkInterfaces = os.networkInterfaces();
  let serverIP = 'localhost';
  
  // Find IPv4 address from network interfaces
  Object.keys(networkInterfaces).forEach(interfaceName => {
    networkInterfaces[interfaceName].forEach(iface => {
      // Skip internal/non-ipv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        serverIP = iface.address;
      }
    });
  });
  
  return serverIP;
}

const SERVER_IP = getServerIP();
const PORT = 5501;

console.log(`Server IP address: ${SERVER_IP}`);

// Simple session management
const sessions = {};

// Admin sessions
const adminSessions = {};

// Generate session ID
function generateSessionId() {
  return crypto.randomBytes(16).toString('hex');
}

// Database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'sayali@123',
  database: 'hostelhub'
});

// Connect to MySQL
db.connect(err => {
  if (err) {
    console.error('Error connecting to MySQL database:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// Function to serve HTML file
function serveHtmlFile(req, res, fileName, needsAuth = false, sessionId = null, sessions = {}) {
  // Check authentication if needed
  if (needsAuth && (!sessionId || !sessions[sessionId])) {
    res.writeHead(302, { 'Location': '/login.html' });
    res.end();
    return;
  }
  
  fs.readFile(path.join(__dirname, 'public', fileName), (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end(`Error loading ${fileName}`);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(content);
  });
}

// Handle static file requests
function serveStaticFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // File not found
        console.error(`File not found: ${filePath}`);
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        // Server error
        console.error(`Server error when serving ${filePath}:`, err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Internal Server Error');
      }
      return;
    }

    // Success - return file content
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

// Create HTTP server
const server = http.createServer((req, res) => {
  // Parse cookies
  const cookies = cookie.parse(req.headers.cookie || '');
  
  // Log the request
  console.log(`${req.method} ${req.url}`);
  
  // Parse URL
  const parsedUrl = url.parse(req.url);
  
  // Handle static files (CSS, JS, images)
  if (req.method === 'GET') {
    // Handle uploaded images in /uploads directory
    if (parsedUrl.pathname.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, 'public', parsedUrl.pathname);
      const extname = path.extname(filePath).toLowerCase();
      
      // Set content type based on file extension
      let contentType = 'application/octet-stream'; // Default
      switch (extname) {
        case '.jpg':
        case '.jpeg':
          contentType = 'image/jpeg';
          break;
        case '.png':
          contentType = 'image/png';
          break;
        case '.gif':
          contentType = 'image/gif';
          break;
        case '.webp':
          contentType = 'image/webp';
          break;
      }
      
      console.log(`Serving uploaded file: ${filePath}`);
      serveStaticFile(res, filePath, contentType);
      return;
    }

  // Handle direct HTML file requests
  if (req.url.endsWith('.html')) {
    // Special case for logout.html
    if (req.url === '/logout.html') {
        if (cookies.sessionId && sessions[cookies.sessionId]) {
          delete sessions[cookies.sessionId];
      }
      
      res.writeHead(302, {
        'Location': '/homepage.html',
        'Set-Cookie': 'sessionId=; HttpOnly; Path=/; Max-Age=0'
      });
      res.end();
      return;
    }
    
    // Special case for admin-dashboard.html (requires admin authentication)
    if (req.url === '/admin-dashboard.html') {
      // Check for admin session
      const adminSessionId = cookies.adminSessionId;
      if (!adminSessionId || !adminSessions[adminSessionId]) {
        res.writeHead(302, { 'Location': '/homepage.html' });
        res.end();
        return;
      }
      
      serveHtmlFile(req, res, 'admin-dashboard.html');
      return;
    }
    
    // Special case for complaints.html (requires student authentication)
    if (req.url === '/complaints.html') {
        if (!cookies.sessionId || !sessions[cookies.sessionId]) {
        res.writeHead(302, { 'Location': '/login.html' });
        res.end();
        return;
      }
      
      serveHtmlFile(req, res, 'complaints.html');
      return;
    }
    
    const fileName = req.url.substring(req.url.lastIndexOf('/') + 1);
    const protectedFiles = ['home.html', 'scan.html']; // Files that require auth
    
      if (protectedFiles.includes(fileName) && !cookies.sessionId) {
      res.writeHead(302, { 'Location': '/login.html' });
      res.end();
    } else {
      serveHtmlFile(req, res, fileName);
    }
    return;
    }
  }

  // Main route handlers
  if (req.url === '/') {
    // Redirect to homepage
    res.writeHead(302, { 'Location': '/homepage.html' });
    res.end();
  } 
  // Access instructions page
  else if (req.url === '/access-instructions') {
    serveHtmlFile(req, res, 'access-instructions.html');
  }
  // Registration page
  else if (req.url === '/register') {
    serveHtmlFile(req, res, 'register.html');
  } 
  // Login page
  else if (req.url === '/login') {
    serveHtmlFile(req, res, 'login.html');
  } 
  // Home page (protected)
  else if (req.url === '/home') {
    serveHtmlFile(req, res, 'home.html', true, cookies.sessionId, sessions);
  } 
  // QR scanning page (protected)
  else if (req.url === '/scan') {
    serveHtmlFile(req, res, 'scan.html', true, cookies.sessionId, sessions);
  }
  // QR code page (for printing)
  else if (req.url === '/qr-code') {
    serveHtmlFile(req, res, 'qr-code.html');
  }
  // Complaints page (protected)
  else if (req.url === '/complaints') {
    serveHtmlFile(req, res, 'complaints.html', true, cookies.sessionId, sessions);
  }
  // Logout route
  else if (req.url === '/logout') {
    if (cookies.sessionId && sessions[cookies.sessionId]) {
      delete sessions[cookies.sessionId];
    }
    
    res.writeHead(302, {
      'Location': '/login.html',
      'Set-Cookie': 'sessionId=; HttpOnly; Path=/; Max-Age=0'
    });
    res.end();
  }
  // Serve CSS files
  else if (req.url.endsWith('.css')) {
    fs.readFile(path.join(__dirname, 'public', req.url), (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end('CSS file not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/css' });
      res.end(content);
    });
  } 
  // Serve JavaScript files
  else if (req.url.endsWith('.js')) {
    fs.readFile(path.join(__dirname, 'public', req.url), (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end('JavaScript file not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/javascript' });
      res.end(content);
    });
  } 
  // Login API endpoint
  else if (req.url === '/api/login' && req.method === 'POST') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      const formData = querystring.parse(body);
      const { username, password } = formData;
      
      // Query to find user with matching username and password
      const sql = 'SELECT * FROM students WHERE username = ? AND password = ? LIMIT 1';
      
      db.query(sql, [username, password], (err, results) => {
        if (err) {
          console.error('Login error:', err);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Server error');
          return;
        }
        
        if (results.length > 0) {
          // User found, create session
          const user = results[0];
          const sessionId = generateSessionId();
          sessions[sessionId] = {
            userId: user.id,
            username: user.username,
            firstName: user.first_name,
            lastName: user.last_name
          };
          
          // Set cookie and redirect to home
          res.writeHead(200, {
            'Content-Type': 'text/plain',
            'Set-Cookie': `sessionId=${sessionId}; HttpOnly; Path=/; Max-Age=3600`
          });
          res.end('Login successful');
        } else {
          // User not found or wrong password
          res.writeHead(401, { 'Content-Type': 'text/plain' });
          res.end('Invalid username or password');
        }
      });
    });
  } 
  // Student details endpoint
  else if (req.url === '/api/student-details' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    // Query to get all student details
    const sql = 'SELECT id, first_name, last_name, email, phone_number, gr_number, ' +
                'course, branch, year, parent_name, parent_phone, parent_email, ' +
                'blood_group, permanent_address, username, created_at ' +
                'FROM students WHERE id = ?';
    
    db.query(sql, [userId], (err, results) => {
      if (err) {
        console.error('Error fetching student details:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching student details');
        return;
      }
      
      if (results.length === 0) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Student not found');
        return;
      }
      
      // Return student details (excluding password)
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results[0]));
    });
  }
  // User data API endpoint (for home page)
  else if (req.url === '/api/user' && cookies.sessionId) {
    console.log('User session data:', sessions[cookies.sessionId]);
    
    // Check if the session exists before accessing its properties
    if (sessions[cookies.sessionId]) {
    const userData = {
            userId: sessions[cookies.sessionId].userId,
            username: sessions[cookies.sessionId].username,
            firstName: sessions[cookies.sessionId].firstName,
            lastName: sessions[cookies.sessionId].lastName
    };
    console.log('Sending user data:', userData);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(userData));
    } else {
        // Session ID exists in cookie but not in sessions object
        console.log('Invalid session ID in cookie');
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid session' }));
    }
  }
  // Handle form submission
  else if (req.url === '/api/register' && req.method === 'POST') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      const formData = querystring.parse(body);
      
      const sql = `INSERT INTO students 
        (first_name, last_name, email, phone_number, gr_number, 
        course, branch, year, parent_name, parent_phone, 
        parent_email, blood_group, permanent_address, username, password) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      
      const values = [
        formData.first_name, formData.last_name, formData.email, 
        formData.phone_number, formData.gr_number, formData.course, 
        formData.branch, formData.year, formData.parent_name, 
        formData.parent_phone, formData.parent_email, formData.blood_group, 
        formData.permanent_address, formData.username, formData.password
      ];
      
      db.query(sql, values, (err, result) => {
        if (err) {
          console.error('Error registering student:', err);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Error registering student');
          return;
        }
        
        console.log('Student registered successfully');
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Registration successful!');
      });
    });
  } 
  // Get student status API
  else if (req.url === '/api/student-status' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    const sql = 'SELECT status FROM students WHERE id = ?';
    
    db.query(sql, [userId], (err, results) => {
      if (err) {
        console.error('Error fetching student status:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching student status');
        return;
      }
      
      if (results.length === 0) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Student not found');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: results[0].status }));
    });
  }
  
  // Entry/Exit API endpoint
  else if (req.url === '/api/entry-exit' && req.method === 'POST' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      const formData = querystring.parse(body);
      const { type, reason, expected_return_time, destination, purpose } = formData;
      
      // Start a transaction to ensure both operations succeed or fail together
      db.beginTransaction(err => {
        if (err) {
          console.error('Error starting transaction:', err);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Server error');
          return;
        }
        
        // Update student status
        const newStatus = type === 'entry' ? 'inHostel' : 'outHostel';
        const updateStatusSql = 'UPDATE students SET status = ? WHERE id = ?';
        
        db.query(updateStatusSql, [newStatus, userId], (err, result) => {
          if (err) {
            return db.rollback(() => {
              console.error('Error updating student status:', err);
              res.writeHead(500, { 'Content-Type': 'text/plain' });
              res.end('Error updating student status');
            });
          }
          
          // Log the entry/exit (without the purpose column for now)
          const logSql = 'INSERT INTO entry_exit_logs (student_id, log_type, reason, expected_return_time, destination) VALUES (?, ?, ?, ?, ?)';
          const logValues = [userId, type, reason || null, expected_return_time || null, destination || null];
          
          db.query(logSql, logValues, (err, logResult) => {
            if (err) {
              return db.rollback(() => {
                console.error('Error logging entry/exit:', err);
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error logging entry/exit');
              });
            }
            
            // Store purpose as a variable for notification logic
            // But don't try to store it in database until we add the column
            const exitPurpose = type === 'exit' ? purpose : null;
            
            // If this is an exit with specific purposes, send email to parent
            if (type === 'exit' && exitPurpose && ['going_home', 'long_trip', 'personal_outing', 'other'].includes(exitPurpose)) {
              // Get purpose label for email
              const purposeLabels = {
                'going_home': 'Going Home',
                'long_trip': 'Long Trip (2+ days)',
                'personal_outing': 'Personal Outing',
                'other': reason || 'Other'
              };
              
              const purposeLabel = purposeLabels[exitPurpose];
              const formattedExpectedReturn = expected_return_time ? 
                new Date(expected_return_time).toLocaleString() : 'Not specified';
              
              // Get student details for the email
              db.query('SELECT first_name, last_name FROM students WHERE id = ?', [userId], (err, students) => {
                if (!err && students.length > 0) {
                  const student = students[0];
                  
                  // Send the actual email notification
                  sendEmailToParent(
                    userId, 
                    `HostelHub Alert: ${student.first_name} ${student.last_name} has left the hostel`,
                    `This is to inform you that your child, ${student.first_name} ${student.last_name}, has left the hostel.<br><br>
                    <b>Purpose:</b> ${purposeLabel}<br>
                    <b>Destination:</b> ${destination}<br>
                    <b>Expected Return Time:</b> ${formattedExpectedReturn}<br><br>
                    ${exitPurpose === 'other' ? `<b>Specific Reason:</b> ${reason}<br><br>` : ''}
                    This is an automated notification from the hostel management system.`
                  ).catch(error => {
                    console.error('Error sending exit notification email:', error);
                  });
                }
              });
            }
            
            // If this is an entry, check if it's late and notify parent if it is
            if (type === 'entry') {
              // Get the last exit log to compare with expected return time
              const lastExitSql = `
                SELECT reason, expected_return_time, destination
                FROM entry_exit_logs 
                WHERE student_id = ? AND log_type = 'exit' 
                ORDER BY timestamp DESC LIMIT 1
              `;
              
              db.query(lastExitSql, [userId], (err, exits) => {
                if (!err && exits.length > 0) {
                  const lastExit = exits[0];
                  
                  // Check if student returned later than expected
                  if (lastExit.expected_return_time) {
                    const expectedReturn = new Date(lastExit.expected_return_time);
                    const now = new Date();
                    
                    // If the student is late by more than 30 minutes, notify parents
                    if (now > new Date(expectedReturn.getTime() + 30 * 60 * 1000)) {
                      db.query('SELECT first_name, last_name FROM students WHERE id = ?', [userId], (err, students) => {
                        if (!err && students.length > 0) {
                          const student = students[0];
                          
                          // Send the actual late entry notification
                          sendEmailToParent(
                            userId, 
                            `HostelHub Alert: ${student.first_name} ${student.last_name} returned late to hostel`,
                            `This is to inform you that your child, ${student.first_name} ${student.last_name}, has returned to the hostel later than the expected return time.<br><br>
                            <b>Expected Return:</b> ${expectedReturn.toLocaleString()}<br>
                            <b>Actual Return:</b> ${now.toLocaleString()}<br>
                            <b>Last Known Destination:</b> ${lastExit.destination || 'Not specified'}<br><br>
                            This is an automated notification from the hostel management system.`
                          ).catch(error => {
                            console.error('Error sending late entry notification email:', error);
                          });
                        }
                      });
                    }
                  }
                }
              });
            }
            
            // Commit the transaction
            db.commit(err => {
              if (err) {
                return db.rollback(() => {
                  console.error('Error committing transaction:', err);
                  res.writeHead(500, { 'Content-Type': 'text/plain' });
                  res.end('Error committing transaction');
                });
              }
              
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ 
                success: true, 
                message: type === 'entry' ? 'Entry Successful' : 'Exit Successful',
                status: newStatus
              }));
            });
          });
        });
      });
    });
  }
  
  // Admin login API endpoint
  else if (req.url === '/api/admin-login' && req.method === 'POST') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      const formData = querystring.parse(body);
      const { username, password } = formData;
      
      // Query to find admin with matching username and password
      const sql = 'SELECT * FROM admins WHERE username = ? AND password = ? LIMIT 1';
      
      db.query(sql, [username, password], (err, results) => {
        if (err) {
          console.error('Admin login error:', err);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Server error');
          return;
        }
        
        if (results.length > 0) {
          // Admin found, create session
          const admin = results[0];
          const sessionId = generateSessionId();
          adminSessions[sessionId] = {
            adminId: admin.id,
            username: admin.username,
            name: admin.name
          };
          
          // Set cookie and redirect to admin dashboard
          res.writeHead(200, {
            'Content-Type': 'text/plain',
            'Set-Cookie': `adminSessionId=${sessionId}; HttpOnly; Path=/; Max-Age=3600`
          });
          res.end('Login successful');
        } else {
          // Admin not found or wrong password
          res.writeHead(401, { 'Content-Type': 'text/plain' });
          res.end('Invalid username or password');
        }
      });
    });
  }
  
  // Admin data API endpoint
  else if (req.url === '/api/admin' && req.method === 'GET') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(adminSessions[adminSessionId]));
  }
  
  // Get all students API endpoint (admin only)
  else if (req.url.startsWith('/api/admin/students') && req.method === 'GET') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    // Parse query parameters for filtering
    let filters = {};
    let filterConditions = [];
    let filterValues = [];
    
    if (req.url.includes('?')) {
      const queryString = req.url.split('?')[1];
      console.log('Query string:', queryString); // Debug log
      
      const queryParams = querystring.parse(queryString);
      console.log('Parsed query params:', queryParams); // Debug log
      
      // Process name filter (split into first and last name)
      if (queryParams.name) {
        const nameFilter = `%${queryParams.name}%`;
        filterConditions.push('(first_name LIKE ? OR last_name LIKE ? OR CONCAT(first_name, " ", last_name) LIKE ?)');
        filterValues.push(nameFilter, nameFilter, nameFilter);
      }
      
      // Process email filter
      if (queryParams.email) {
        filterConditions.push('email LIKE ?');
        filterValues.push(`%${queryParams.email}%`);
      }
      
      // Process gr_number filter
      if (queryParams.gr_number) {
        filterConditions.push('gr_number LIKE ?');
        filterValues.push(`%${queryParams.gr_number}%`);
      }
      
      // Process course filter
      if (queryParams.course) {
        filterConditions.push('course = ?');
        filterValues.push(queryParams.course);
      }
      
      // Process year filter
      if (queryParams.year) {
        filterConditions.push('year = ?');
        filterValues.push(queryParams.year);
      }
      
      // Process status filter
      if (queryParams.status) {
        filterConditions.push('status = ?');
        filterValues.push(queryParams.status);
      }
    }
    
    console.log('Filter conditions:', filterConditions); // Debug log
    console.log('Filter values:', filterValues); // Debug log
    
    // Build the SQL query with any filters
    let sql = 'SELECT id, first_name, last_name, email, phone_number, gr_number, ' +
              'course, branch, year, status FROM students';
              
    if (filterConditions.length > 0) {
      sql += ' WHERE ' + filterConditions.join(' AND ');
    }
    
    sql += ' ORDER BY id DESC';
    
    console.log('SQL query:', sql); // Debug log
    
    db.query(sql, filterValues, (err, results) => {
      if (err) {
        console.error('Error fetching students:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching students');
        return;
      }
      
      console.log(`Found ${results.length} students matching criteria`); // Debug log
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Get all entry/exit logs API endpoint (admin only)
  else if (req.url === '/api/admin/logs' && req.method === 'GET') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    const sql = 'SELECT l.id, l.student_id, s.first_name, s.last_name, l.log_type, ' +
                'l.reason, l.expected_return_time, l.destination, l.timestamp ' +
                'FROM entry_exit_logs l ' +
                'JOIN students s ON l.student_id = s.id ' +
                'ORDER BY l.timestamp DESC LIMIT 100';
    
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching logs:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching logs');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Submit complaint API endpoint (student only)
  else if (req.url === '/api/complaints/submit' && req.method === 'POST' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    console.log('Processing complaint submission for userId:', userId);
    console.log('Session data:', sessions[cookies.sessionId]);
    
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      const formData = querystring.parse(body);
      const { subject, description } = formData;
      
      console.log('Received complaint data:');
      console.log('Subject:', subject);
      console.log('Description:', description);
      
      if (!subject || !description) {
        console.error('Missing required fields');
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Subject and description are required');
        return;
      }
      
      if (!userId) {
        console.error('User ID not found in session');
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('User ID not found in session');
        return;
      }
      
      const sql = 'INSERT INTO complaints (student_id, subject, description) VALUES (?, ?, ?)';
      const values = [userId, subject, description];
      
      console.log('Executing SQL:', sql);
      console.log('With values:', values);
      
      db.query(sql, values, (err, result) => {
        if (err) {
          console.error('Error submitting complaint:', err);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Error submitting complaint: ' + err.message);
          return;
        }
        
        console.log('Complaint submitted successfully:', result);
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Complaint submitted successfully');
      });
    });
  }
  
  // Get student complaints API endpoint
  else if (req.url === '/api/complaints' && req.method === 'GET' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    const sql = 'SELECT * FROM complaints WHERE student_id = ? ORDER BY created_at DESC';
    
    db.query(sql, [userId], (err, results) => {
      if (err) {
        console.error('Error fetching complaints:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching complaints');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Get all complaints API endpoint (admin only)
  else if (req.url === '/api/admin/complaints' && req.method === 'GET') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    const sql = 'SELECT c.*, s.first_name, s.last_name FROM complaints c ' +
                'JOIN students s ON c.student_id = s.id ' +
                'ORDER BY c.created_at DESC';
    
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching all complaints:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching all complaints');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Admin respond to complaint API endpoint
  else if (req.url === '/api/admin/respond-complaint' && req.method === 'POST') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      const formData = querystring.parse(body);
      const { complaintId, status, adminResponse } = formData;
      
      if (!complaintId || !status || !adminResponse) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Complaint ID, status, and response are required');
        return;
      }
      
      const sql = 'UPDATE complaints SET status = ?, admin_response = ? WHERE id = ?';
      const values = [status, adminResponse, complaintId];
      
      db.query(sql, values, (err, result) => {
        if (err) {
          console.error('Error updating complaint:', err);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Error updating complaint');
          return;
        }
        
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Complaint updated successfully');
      });
    });
  }
  
  // Admin logout endpoint
  else if (req.url === '/admin-logout.html') {
    const adminSessionId = cookies.adminSessionId;
    if (adminSessionId && adminSessions[adminSessionId]) {
      delete adminSessions[adminSessionId];
    }
    
    res.writeHead(302, {
      'Location': '/admin-login.html',
      'Set-Cookie': 'adminSessionId=; HttpOnly; Path=/; Max-Age=0'
    });
    res.end();
  }
  
  // Alternative complaint submission endpoint using URL parameters
  else if (req.url.startsWith('/api/complaints/submit-alt') && req.method === 'GET' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    console.log('Processing alternative complaint submission for userId:', userId);
    
    // Parse URL parameters
    const urlParts = req.url.split('?');
    if (urlParts.length < 2) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Missing parameters');
      return;
    }
    
    const queryParams = querystring.parse(urlParts[1]);
    const subject = queryParams.subject;
    const description = queryParams.description;
    
    console.log('Received alt complaint data:');
    console.log('Subject:', subject);
    console.log('Description:', description);
    
    if (!subject || !description) {
      console.error('Missing required fields');
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Subject and description are required');
      return;
    }
    
    if (!userId) {
      console.error('User ID not found in session');
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('User ID not found in session');
      return;
    }
    
    const sql = 'INSERT INTO complaints (student_id, subject, description) VALUES (?, ?, ?)';
    const values = [userId, subject, description];
    
    console.log('Executing SQL:', sql);
    console.log('With values:', values);
    
    db.query(sql, values, (err, result) => {
      if (err) {
        console.error('Error submitting complaint:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error submitting complaint: ' + err.message);
        return;
      }
      
      console.log('Complaint submitted successfully:', result);
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('Complaint submitted successfully');
    });
  }
  
  // Roommate Finder API Endpoints
  
  // Get user's roommate preferences
  else if (req.url === '/api/roommate-preferences' && req.method === 'GET' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    const sql = 'SELECT * FROM roommate_preferences WHERE student_id = ? LIMIT 1';
    
    db.query(sql, [userId], (err, results) => {
      if (err) {
        console.error('Error fetching roommate preferences:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching roommate preferences');
        return;
      }
      
      if (results.length === 0) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Roommate preferences not found');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results[0]));
    });
  }
  
  // Save/update roommate preferences
  else if (req.url === '/api/roommate-preferences' && req.method === 'POST' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const preferenceData = JSON.parse(body);
        
        // Check required fields
        const requiredFields = ['sleepTime', 'wakeTime', 'cleanliness', 'studyHabits', 'hobbies', 'guestsComfort'];
        const missingFields = requiredFields.filter(field => !preferenceData[field]);
        
        if (missingFields.length > 0) {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end(`Missing required fields: ${missingFields.join(', ')}`);
          return;
        }
        
        // Normalize data for DB
        const preferences = {
          student_id: userId,
          sleep_time: preferenceData.sleepTime,
          wake_time: preferenceData.wakeTime,
          cleanliness: preferenceData.cleanliness,
          study_habits: preferenceData.studyHabits,
          hobbies: preferenceData.hobbies,
          food_preferences: preferenceData.foodPreferences || null,
          smoking: preferenceData.smoking || false,
          drinking: preferenceData.drinking || false,
          guests_comfort: preferenceData.guestsComfort,
          bio: preferenceData.bio || null,
          is_looking_for_roommate: preferenceData.isLookingForRoommate !== undefined ? preferenceData.isLookingForRoommate : true
        };
        
        // Check if preferences already exist for this user
        db.query('SELECT id FROM roommate_preferences WHERE student_id = ?', [userId], (err, results) => {
          if (err) {
            console.error('Error checking for existing preferences:', err);
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error checking for existing preferences');
            return;
          }
          
          let sql;
          let values;
          
          if (results.length > 0) {
            // Update existing preferences
            const prefId = results[0].id;
            sql = `UPDATE roommate_preferences 
                   SET sleep_time = ?, wake_time = ?, cleanliness = ?, 
                       study_habits = ?, hobbies = ?, food_preferences = ?,
                       smoking = ?, drinking = ?, guests_comfort = ?,
                       bio = ?, is_looking_for_roommate = ?
                   WHERE id = ?`;
            values = [
              preferences.sleep_time, preferences.wake_time, preferences.cleanliness,
              preferences.study_habits, preferences.hobbies, preferences.food_preferences,
              preferences.smoking, preferences.drinking, preferences.guests_comfort,
              preferences.bio, preferences.is_looking_for_roommate, prefId
            ];
          } else {
            // Insert new preferences
            sql = `INSERT INTO roommate_preferences
                   (student_id, sleep_time, wake_time, cleanliness, study_habits, 
                    hobbies, food_preferences, smoking, drinking, guests_comfort,
                    bio, is_looking_for_roommate)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            values = [
              preferences.student_id, preferences.sleep_time, preferences.wake_time,
              preferences.cleanliness, preferences.study_habits, preferences.hobbies,
              preferences.food_preferences, preferences.smoking, preferences.drinking,
              preferences.guests_comfort, preferences.bio, preferences.is_looking_for_roommate
            ];
          }
          
          db.query(sql, values, (err, result) => {
            if (err) {
              console.error('Error saving roommate preferences:', err);
              res.writeHead(500, { 'Content-Type': 'text/plain' });
              res.end('Error saving roommate preferences');
              return;
            }
            
            // Return saved preferences
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(preferences));
          });
        });
      } catch (error) {
        console.error('Error parsing preferences data:', error);
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Invalid JSON data');
      }
    });
  }
  
  // Search for potential roommates
  else if (req.url === '/api/roommate-search' && req.method === 'GET' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    // Join student info with roommate preferences
    const sql = `
      SELECT rp.*, s.first_name, s.last_name, s.course, s.branch, s.year, s.phone_number as phone
      FROM roommate_preferences rp
      JOIN students s ON rp.student_id = s.id
      WHERE rp.student_id != ?
    `;
    
    db.query(sql, [userId], (err, results) => {
      if (err) {
        console.error('Error searching for roommates:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error searching for roommates');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Handle roommate-finder.html route
  else if (req.url === '/roommate-finder.html') {
    // Check if student is logged in
    if (!cookies.sessionId) {
      console.log('Student not logged in, redirecting to login');
      return res.redirect('/login.html');
    }
    
    // Serve the roommate finder HTML file
    serveHtmlFile(req, res, 'roommate-finder.html');
  }
  
  // API endpoint to get all nearby locations
  else if (req.url === '/api/nearby-locations' && req.method === 'GET') {
    db.query(`SELECT * FROM nearby_locations ORDER BY location_type, location_name`, (err, results) => {
      if (err) {
        console.error('Error fetching nearby locations:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to fetch nearby locations' }));
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // API endpoint to get nearby locations by type
  else if (req.url.match(/^\/api\/nearby-locations\/([^\/]+)$/) && req.method === 'GET') {
    const type = req.url.split('/')[3];
    
    db.query(`SELECT * FROM nearby_locations WHERE location_type = ? ORDER BY location_name`, [type], (err, results) => {
      if (err) {
        console.error('Error fetching nearby locations by type:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to fetch nearby locations' }));
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // API endpoint to add a new nearby location (admin only)
  else if (req.url === '/api/nearby-locations' && req.method === 'POST') {
    // Check if admin is logged in
    if (!cookies.adminSessionId || !adminSessions[cookies.adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Admin authentication required' }));
      return;
    }
    
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const { locationName, locationType, locationLink } = JSON.parse(body);
        
        if (!locationName || !locationType || !locationLink) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing required fields' }));
          return;
        }
        
        db.query(
          `INSERT INTO nearby_locations (location_name, location_type, map_link) VALUES (?, ?, ?)`,
          [locationName, locationType, locationLink],
          function(err, result) {
            if (err) {
              console.error('Error adding location:', err);
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Failed to add location' }));
              return;
            }
            
            const insertId = result.insertId;
            db.query(`SELECT * FROM nearby_locations WHERE id = ?`, [insertId], (err, results) => {
              if (err) {
                console.error('Error fetching new location:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Location added but failed to retrieve details' }));
                return;
              }
              
              res.writeHead(201, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify(results[0]));
            });
          }
        );
      } catch (e) {
        console.error('Error parsing request body:', e);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request body' }));
      }
    });
  }
  
  // API endpoint to update a nearby location (admin only)
  else if (req.url.match(/^\/api\/nearby-locations\/(\d+)$/) && req.method === 'PUT') {
    // Check if admin is logged in
    if (!cookies.adminSessionId || !adminSessions[cookies.adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Admin authentication required' }));
      return;
    }
    
    const locationId = req.url.split('/')[3];
    
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const { locationName, locationType, locationLink } = JSON.parse(body);
        
        if (!locationName || !locationType || !locationLink) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing required fields' }));
          return;
        }
        
        db.query(
          `UPDATE nearby_locations 
           SET location_name = ?, location_type = ?, map_link = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [locationName, locationType, locationLink, locationId],
          function(err, result) {
            if (err) {
              console.error('Error updating location:', err);
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Failed to update location' }));
              return;
            }
            
            if (result.affectedRows === 0) {
              res.writeHead(404, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Location not found' }));
              return;
            }
            
            db.query(`SELECT * FROM nearby_locations WHERE id = ?`, [locationId], (err, results) => {
              if (err) {
                console.error('Error fetching updated location:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Location updated but failed to retrieve details' }));
                return;
              }
              
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify(results[0]));
            });
          }
        );
      } catch (e) {
        console.error('Error parsing request body:', e);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request body' }));
      }
    });
  }
  
  // API endpoint to delete a nearby location (admin only)
  else if (req.url.match(/^\/api\/nearby-locations\/(\d+)$/) && req.method === 'DELETE') {
    // Check if admin is logged in
    if (!cookies.adminSessionId || !adminSessions[cookies.adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Admin authentication required' }));
      return;
    }
    
    const locationId = req.url.split('/')[3];
    
    db.query(`DELETE FROM nearby_locations WHERE id = ?`, [locationId], function(err, result) {
      if (err) {
        console.error('Error deleting location:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to delete location' }));
        return;
      }
      
      if (result.affectedRows === 0) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Location not found' }));
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Location deleted successfully' }));
    });
  }
  
  // Feedback API endpoints
  
  // Get user's feedback (student only)
  else if (req.url === '/api/feedback' && req.method === 'GET' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    const sql = 'SELECT * FROM feedback WHERE student_id = ? ORDER BY created_at DESC';
    
    db.query(sql, [userId], (err, results) => {
      if (err) {
        console.error('Error fetching feedback:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching feedback');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Submit feedback (student only)
  else if (req.url === '/api/feedback/submit' && req.method === 'POST' && cookies.sessionId) {
    const userId = sessions[cookies.sessionId].userId;
    
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const feedbackData = JSON.parse(body);
        
        // Check required fields
        const requiredFields = ['category', 'rating', 'message'];
        const missingFields = requiredFields.filter(field => !feedbackData[field]);
        
        if (missingFields.length > 0) {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end(`Missing required fields: ${missingFields.join(', ')}`);
          return;
        }
        
        // Normalize data for DB
        const feedback = {
          student_id: userId,
          category: feedbackData.category,
          rating: parseInt(feedbackData.rating),
          comments: feedbackData.message,
          is_anonymous: feedbackData.isAnonymous || false
        };
        
        // Insert feedback
        const sql = `INSERT INTO feedback 
                     (student_id, category, rating, comments, is_anonymous) 
                     VALUES (?, ?, ?, ?, ?)`;
        const values = [
          feedback.student_id,
          feedback.category,
          feedback.rating,
          feedback.comments,
          feedback.is_anonymous
        ];
        
        db.query(sql, values, (err, result) => {
          if (err) {
            console.error('Error submitting feedback:', err);
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error submitting feedback');
            return;
          }
          
          // Return feedback data with ID
          feedback.id = result.insertId;
          feedback.created_at = new Date();
          feedback.status = 'pending';
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(feedback));
        });
      } catch (error) {
        console.error('Error parsing feedback data:', error);
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Invalid JSON data');
      }
    });
  }
  
  // Get all feedback (admin only)
  else if (req.url === '/api/admin/feedback' && req.method === 'GET') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    const sql = `SELECT f.*, s.first_name, s.last_name FROM feedback f 
                JOIN students s ON f.student_id = s.id 
                ORDER BY f.created_at DESC`;
    
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching all feedback:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching all feedback');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Admin respond to feedback
  else if (req.url === '/api/admin/respond-feedback' && req.method === 'POST') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const responseData = JSON.parse(body);
        const { feedbackId, status, adminResponse } = responseData;
        
        if (!feedbackId || !status || !adminResponse) {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end('Feedback ID, status, and response are required');
          return;
        }
        
        const sql = 'UPDATE feedback SET status = ?, admin_response = ? WHERE id = ?';
        const values = [status, adminResponse, feedbackId];
        
        db.query(sql, values, (err, result) => {
          if (err) {
            console.error('Error updating feedback:', err);
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error updating feedback');
            return;
          }
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, message: 'Feedback response submitted successfully' }));
        });
      } catch (error) {
        console.error('Error parsing feedback response data:', error);
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Invalid JSON data');
      }
    });
  }
  
  // Add link to feedback page in the home.html navbar
  else if (req.url === '/feedback.html') {
    // Check if student is logged in
    if (!cookies.sessionId) {
      res.writeHead(302, { 'Location': '/login.html' });
      res.end();
      return;
    }
    
    // Serve the feedback HTML file
    serveHtmlFile(req, res, 'feedback.html');
  }
  
  // Add link to notices page
  else if (req.url === '/notices.html') {
    // Check if student is logged in
    if (!cookies.sessionId) {
      res.writeHead(302, { 'Location': '/login.html' });
      res.end();
      return;
    }
    
    // Serve the notices HTML file
    serveHtmlFile(req, res, 'notices.html');
  }
  
  // Get notices for students (public)
  else if (req.url === '/api/notices' && req.method === 'GET') {
    // Only get active notices
    const sql = 'SELECT id, title, content, image_path, created_at FROM notices WHERE is_active = 1 ORDER BY created_at DESC';
    
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching notices:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching notices');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Admin notices API - Get all notices
  else if (req.url === '/api/admin/notices' && req.method === 'GET') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    const sql = 'SELECT * FROM notices ORDER BY created_at DESC';
    
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching notices:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error fetching notices');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(results));
    });
  }
  
  // Handle standalone image uploads for notices
  else if (req.url === '/api/admin/upload-image' && req.method === 'POST') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }
    
    // Handle file upload with formidable
    const form = new formidable.IncomingForm({
      uploadDir: path.join(__dirname, 'uploads'),
      keepExtensions: true,
      multiples: false,
      maxFileSize: 5 * 1024 * 1024 // 5MB max file size
    });
    
    form.parse(req, (err, fields, files) => {
      if (err) {
        console.error('Error parsing form data:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Error processing upload' }));
        return;
      }
      
      // Check if image was uploaded
      if (!files.image || files.image.size === 0) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'No image file provided' }));
        return;
      }
      
      try {
        // Get file extension
        const originalExt = path.extname(files.image.originalFilename).toLowerCase();
        const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        
        if (!validExtensions.includes(originalExt)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid image format. Allowed formats: JPG, JPEG, PNG, GIF, WebP' }));
          return;
        }
        
        // Create a unique filename with timestamp and random string
        const timestamp = new Date().getTime();
        const randomString = Math.random().toString(36).substring(2, 8);
        const fileName = `notice_${timestamp}_${randomString}${originalExt}`;
        
        // Public path for browser access
        const imagePath = `/uploads/${fileName}`;
        
        // Ensure uploads directory exists
        if (!fs.existsSync(path.join(__dirname, 'public', 'uploads'))) {
          fs.mkdirSync(path.join(__dirname, 'public', 'uploads'), { recursive: true });
        }
        
        // Move file to public uploads folder
        fs.copyFileSync(
          files.image.filepath,
          path.join(__dirname, 'public', 'uploads', fileName)
        );
        
        // Clean up the temp file
        fs.unlink(files.image.filepath, (err) => {
          if (err) console.error('Error removing temp file:', err);
        });
        
        console.log(`Standalone image uploaded successfully: ${imagePath}`);
        
        // Return success response with the image path
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: true, 
          image_path: imagePath,
          message: 'Image uploaded successfully'
        }));
      } catch (error) {
        console.error('Error processing uploaded file:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Error processing image' }));
      }
    });
  }
  
  // Admin notices API - Add new notice
  else if (req.url === '/api/admin/notices' && req.method === 'POST') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    const adminId = adminSessions[adminSessionId].adminId;
    
    // Handle form data with formidable
    const form = new formidable.IncomingForm();
    
    form.parse(req, (err, fields, files) => {
      if (err) {
        console.error('Error parsing form data:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error processing form data');
        return;
      }
      
      // Validate required fields
      const { title, content } = fields;
      
      if (!title || !content) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Title and content are required');
        return;
      }
      
      // Get is_active field directly
      console.log('Received is_active raw value:', fields.is_active);
      
      // Extract value from array if needed
      let isActiveValue = fields.is_active;
      if (Array.isArray(isActiveValue)) {
        isActiveValue = isActiveValue[0];
      }
      
      // Convert to boolean for database: '1' -> true, anything else -> false
      const isActive = isActiveValue === '1';
      console.log('Final is_active value for DB:', isActive);
      
      // Check if we're using a pre-uploaded image path
      let imagePath = null;
      
      if (fields.image_path) {
        // Use the pre-uploaded image path
        imagePath = Array.isArray(fields.image_path) ? fields.image_path[0] : fields.image_path;
        console.log('Using pre-uploaded image path:', imagePath);
      } else if (files.image && files.image.size > 0) {
        // Process new image upload (fallback for direct uploads)
        try {
          // Get file extension
          const originalExt = path.extname(files.image.originalFilename).toLowerCase();
          const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
          
          if (!validExtensions.includes(originalExt)) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Invalid image format. Allowed formats: JPG, JPEG, PNG, GIF, WebP');
            return;
          }
          
          // Create a unique filename with timestamp and random string
          const timestamp = new Date().getTime();
          const randomString = Math.random().toString(36).substring(2, 8);
          const fileName = `notice_${timestamp}_${randomString}${originalExt}`;
          
          // Public path for browser access
          imagePath = `/uploads/${fileName}`;
          
          // Ensure uploads directory exists
          if (!fs.existsSync(path.join(__dirname, 'public', 'uploads'))) {
            fs.mkdirSync(path.join(__dirname, 'public', 'uploads'), { recursive: true });
          }
          
          // Move file to public uploads folder
          fs.copyFileSync(
            files.image.filepath,
            path.join(__dirname, 'public', 'uploads', fileName)
          );
          
          // Clean up the temp file
          fs.unlink(files.image.filepath, (err) => {
            if (err) console.error('Error removing temp file:', err);
          });
          
          console.log(`Image uploaded successfully: ${imagePath}`);
        } catch (error) {
          console.error('Error processing uploaded file:', error);
          // Continue even if image processing fails - don't set imagePath
          imagePath = null;
        }
      }
      
      // Insert notice to database
      const sql = `INSERT INTO notices 
                  (admin_id, title, content, image_path, is_active) 
                  VALUES (?, ?, ?, ?, ?)`;
      
      const values = [adminId, title, content, imagePath, isActive];
      
      db.query(sql, values, (err, result) => {
        if (err) {
          console.error('Error adding notice:', err);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Error adding notice');
          return;
        }
        
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          id: result.insertId,
          admin_id: adminId,
          title,
          content,
          image_path: imagePath,
          is_active: isActive,
          created_at: new Date()
        }));
      });
    });
  }
  
  // Admin notices API - Edit notice
  else if (req.url.match(/\/api\/admin\/notices\/\d+/) && req.method === 'PUT') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    
    const noticeId = req.url.split('/').pop();
    
    // Handle file upload with formidable
    const form = new formidable.IncomingForm({
      uploadDir: path.join(__dirname, 'uploads'),
      keepExtensions: true,
      multiples: false,
      maxFileSize: 5 * 1024 * 1024 // 5MB max file size
    });
    
    form.parse(req, (err, fields, files) => {
      if (err) {
        console.error('Error parsing form data:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error processing form data');
        return;
      }
      
      // Validate required fields
      const { title, content } = fields;
      
      if (!title || !content) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Title and content are required');
        return;
      }
      
      // Get is_active field directly
      console.log('Update - Received is_active raw value:', fields.is_active);
      
      // Extract value from array if needed
      let isActiveValue = fields.is_active;
      if (Array.isArray(isActiveValue)) {
        isActiveValue = isActiveValue[0];
      }
      
      // Convert to boolean for database: '1' -> true, anything else -> false
      const isActive = isActiveValue === '1';
      console.log('Update - Final is_active value for DB:', isActive);
      
      // First, check if notice exists and get current image
      db.query('SELECT * FROM notices WHERE id = ?', [noticeId], (err, results) => {
        if (err || results.length === 0) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('Notice not found');
          return;
        }
        
        const currentNotice = results[0];
        let imagePath = currentNotice.image_path;
        
        // If new image is uploaded, process it
        if (files.image && files.image.size > 0) {
          try {
            // Get file extension
            const originalExt = path.extname(files.image.originalFilename).toLowerCase();
            const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
            
            if (!validExtensions.includes(originalExt)) {
              res.writeHead(400, { 'Content-Type': 'text/plain' });
              res.end('Invalid image format. Allowed formats: JPG, JPEG, PNG, GIF, WebP');
              return;
            }
            
            // Create a unique filename with timestamp and random string
            const timestamp = new Date().getTime();
            const randomString = Math.random().toString(36).substring(2, 8);
            const fileName = `notice_${timestamp}_${randomString}${originalExt}`;
            
            // Public path for browser access
            imagePath = `/uploads/${fileName}`;
            
            // Ensure uploads directory exists
            if (!fs.existsSync(path.join(__dirname, 'public', 'uploads'))) {
              fs.mkdirSync(path.join(__dirname, 'public', 'uploads'), { recursive: true });
            }
            
            // Move file to public uploads folder
            fs.copyFileSync(
              files.image.filepath,
              path.join(__dirname, 'public', 'uploads', fileName)
            );
            
            // Clean up the temp file
            fs.unlink(files.image.filepath, (err) => {
              if (err) console.error('Error removing temp file:', err);
            });
            
            // Delete old image if exists
            if (currentNotice.image_path) {
              const oldImagePath = path.join(__dirname, 'public', currentNotice.image_path);
              if (fs.existsSync(oldImagePath)) {
                fs.unlink(oldImagePath, (err) => {
                  if (err) console.error('Error removing old image:', err);
                });
              }
            }
            
            console.log(`Image updated successfully: ${imagePath}`);
          } catch (error) {
            console.error('Error processing uploaded file:', error);
            // Continue even if image processing fails - keep old image
          }
        }
        
        // Update notice in database
        const sql = 'UPDATE notices SET title = ?, content = ?, image_path = ?, is_active = ? WHERE id = ?';
        const values = [title, content, imagePath, isActive, noticeId];
        
        db.query(sql, values, (err, result) => {
          if (err) {
            console.error('Error updating notice:', err);
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error updating notice');
            return;
          }
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ 
            id: noticeId,
            title,
            content,
            image_path: imagePath,
            is_active: isActive,
            updated_at: new Date()
          }));
        });
      });
    });
  }
  
  // Admin notices API - Delete notice
  else if (req.url.match(/\/api\/admin\/notices\/\d+/) && req.method === 'DELETE') {
    // Check for admin session
    const adminSessionId = cookies.adminSessionId;
    if (!adminSessionId || !adminSessions[adminSessionId]) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }
    
    const noticeId = parseInt(req.url.split('/').pop());
    
    if (isNaN(noticeId)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid notice ID' }));
      return;
    }
    
    // First, get the notice details to check for image
    db.query('SELECT * FROM notices WHERE id = ?', [noticeId], (err, results) => {
      if (err) {
        console.error('Error fetching notice for deletion:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Database error' }));
        return;
      }
      
      if (results.length === 0) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Notice not found' }));
        return;
      }
      
      const notice = results[0];
      
      // Delete the notice from the database
      db.query('DELETE FROM notices WHERE id = ?', [noticeId], (err, result) => {
        if (err) {
          console.error('Error deleting notice:', err);
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Error deleting notice' }));
          return;
        }
        
        // If notice had an image, delete the image file
        if (notice.image_path) {
          const imagePath = path.join(__dirname, 'public', notice.image_path);
          
          // Check if the file exists before attempting to delete
          if (fs.existsSync(imagePath)) {
            try {
              fs.unlinkSync(imagePath);
              console.log(`Deleted image file: ${imagePath}`);
            } catch (error) {
              console.error(`Error deleting image file: ${imagePath}`, error);
              // Continue even if image deletion fails
            }
          }
        }
        
        // Send success response
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: true, 
          message: 'Notice deleted successfully',
          deletedId: noticeId
        }));
      });
    });
  }
  
  // Handle 404
  else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

// Try to start the server on the specified port, if not available try the next port
function startServer(port) {
  const serverInstance = server.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://${SERVER_IP}:${port}`);
    console.log(`QR code URL: http://${SERVER_IP}:${port}/scan`);
  });

  serverInstance.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is already in use, trying port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });
}

// Start the server
startServer(PORT); 