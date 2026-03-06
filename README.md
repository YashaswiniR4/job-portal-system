# 💼 Job Portal System

A complete, production-ready Job Portal System built with Node.js, Express, MySQL, and Vanilla JavaScript. Perfect for internship submission and professional projects.

## 🎯 Features

✨ **User Management**
- 👤 User registration and login
- 🔒 JWT-based authentication
- 🔐 Password hashing with bcrypt
- 👥 Three user roles: Admin, Employer, Candidate

🎯 **Role-Based Access Control**
- **👨‍💻 Employer**: Post jobs, view applicants, manage applications
- **👨‍🎓 Candidate**: Browse jobs, apply for positions, track applications
- **🔑 Admin**: Approve jobs, manage system

💼 **Job Management**
- ✅ Create job listings
- 📋 View all approved jobs
- 🔍 Search and filter jobs
- ⏳ Job approval workflow

📝 **Application Management**
- 📄 Apply to jobs with resume and cover letter
- 📊 Track application status
- ✅/❌ Accept or reject applicants
- 📧 View all applications

🎨 **Modern UI/UX**
- 💙 Professional gradient design
- 📱 Fully responsive layout
- 🎯 Card-based job listings
- 🌙 Dark/Light friendly colors
- ⚡ Real-time updates
- 🎭 Smooth animations

## 📋 Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MySQL** - Relational database
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **dotenv** - Environment variables
- **CORS** - Cross-origin requests

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling & animations
- **Vanilla JavaScript** - Interactivity
- **Responsive Design** - Mobile-friendly

### Tools
- **MySQL Workbench** or **MySQL CLI**
- **VS Code** - Code editor
- **Postman** - API testing
- **Node.js Package Manager (npm)**

## 📁 Project Structure

```
job-portal-system/
│
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection
│   │
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   ├── jobController.js      # Job logic
│   │   └── applicationController.js  # Application logic
│   │
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT & role verification
│   │
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── jobRoutes.js          # Job endpoints
│   │   └── applicationRoutes.js  # Application endpoints
│   │
│   ├── server.js                 # Express app
│   ├── package.json              # Dependencies
│   └── .env                      # Environment variables
│
├── frontend/
│   ├── index.html                # Home page
│   ├── login.html                # Login page
│   ├── register.html             # Registration page
│   ├── dashboard.html            # Admin/Employer/Candidate dashboard
│   ├── jobs.html                 # Job listings
│   ├── apply.html                # Job application form
│   │
│   ├── css/
│   │   └── styles.css            # Main styling
│   │
│   └── js/
│       ├── app.js                # Core functionality
│       ├── jobs.js               # Job page logic
│       └── dashboard.js          # Dashboard logic
│
└── database/
    └── schema.sql                # Database schema
```

## 🚀 Getting Started

### Prerequisites

Ensure you have installed:
- **Node.js** (v14+) [Download](https://nodejs.org/)
- **MySQL Server** (v5.7+) [Download](https://www.mysql.com/downloads/)
- **Git** (optional)

### Step 1: Set Up Database

1. **Open MySQL Command Line or MySQL Workbench**

```bash
mysql -u root -p
```

2. **Create Database and Import Schema**

```sql
CREATE DATABASE job_portal;
USE job_portal;

-- Copy entire content from database/schema.sql and paste here
-- OR run:
SOURCE /path/to/schema.sql;
```

3. **Verify Tables**

```sql
SHOW TABLES;
-- Should display: applications, jobs, users
```

### Step 2: Set Up Backend

1. **Navigate to backend directory**

```bash
cd backend
```

2. **Install Dependencies**

```bash
npm install
```

3. **Configure Environment Variables**

Create or update `.env` file:

```env
PORT=5000
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=          # Leave empty if no password, or add your password
MYSQL_DATABASE=job_portal
JWT_SECRET=your_super_secret_jwt_key_2024_change_this
JWT_EXPIRE=7d
```

4. **Start Backend Server**

```bash
node server.js
```

Expected output:
```
╔══════════════════════════════════════╗
║     🚀 Job Portal System Backend     ║
║     Server running on port 5000      ║
╚══════════════════════════════════════╝
```

### Step 3: Launch Frontend

1. **Open in Browser**

Simply open `frontend/index.html` in your browser or right-click and select "Open with Live Server" (VS Code extension)

Or use a simple HTTP server:

```bash
# If you have Python installed
cd frontend
python -m http.server 8000

# Then visit: http://localhost:8000
```

## 🔐 Test Accounts

The database comes with pre-configured test accounts:

### Admin Account
- **Email:** admin@jobportal.com
- **Password:** admin123
- **Role:** Admin

### Employer Account
- **Email:** employer@techsolutions.com
- **Password:** employer123
- **Role:** Employer

### Candidate Account
- **Email:** candidate@email.com
- **Password:** candidate123
- **Role:** Candidate

## 📡 API Endpoints

### Authentication
```
POST   /auth/register           - Register new user
POST   /auth/login              - Login and get token
```

### Jobs
```
GET    /jobs/approved           - Get all approved jobs
POST   /jobs/create             - Create new job (Employer)
PUT    /jobs/approve/:id        - Approve job (Admin)
GET    /jobs/my-jobs            - Get employer's jobs (Employer)
GET    /jobs/:id                - Get job details
```

### Applications
```
POST   /applications/apply/:jobId        - Apply to job (Candidate)
GET    /applications/my-applications     - Get my applications (Candidate)
GET    /applications/job/:jobId          - Get job applicants (Employer)
PUT    /applications/:id/status          - Update application status
```

## 🧪 Testing with Postman

1. **Import API Collection**

Create requests with these examples:

**Login (Get Token)**
```
POST http://localhost:5000/auth/login
Content-Type: application/json

{
  "email": "employer@techsolutions.com",
  "password": "employer123"
}
```

**Create Job**
```
POST http://localhost:5000/jobs/create
Authorization: Bearer <TOKEN_FROM_LOGIN>
Content-Type: application/json

{
  "title": "Senior Full Stack Developer",
  "description": "We are looking for an experienced full stack developer...",
  "company": "Tech Solutions Inc",
  "salary": "$80,000 - $120,000",
  "location": "San Francisco, USA",
  "job_type": "Full-time",
  "skills_required": "JavaScript, React, Node.js, MySQL",
  "experience_level": "Senior"
}
```

**Approve Job (Admin)**
```
PUT http://localhost:5000/jobs/approve/1
Authorization: Bearer <ADMIN_TOKEN>
```

**Apply to Job (Candidate)**
```
POST http://localhost:5000/applications/apply/1
Authorization: Bearer <CANDIDATE_TOKEN>
Content-Type: application/json

{
  "resume": "Your resume text here...",
  "cover_letter": "Your cover letter here..."
}
```

## 🎨 UI Features

- **Gradient Headers**: Beautiful blue to purple gradient
- **Card-Based Design**: Clean, organized job listings
- **Responsive Grid**: Works on all screen sizes
- **Hover Effects**: Interactive elements with smooth transitions
- **Status Indicators**: Visual feedback for job and application status
- **Forms Validation**: Client-side validation with error messages
- **Loading States**: Visual feedback during operations
- **Modal Dialogs**: Smooth popup interactions

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Protected API routes with middleware
- ✅ SQL injection prevention with parameterized queries
- ✅ XSS protection with HTML escaping
- ✅ CORS enabled for safe cross-origin requests
- ✅ Environment variables for sensitive data

## 🐛 Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution:** Ensure MySQL is running
```bash
# Windows
net start MySQL80

# macOS
mysql.server start

# Linux
sudo systemctl start mysql
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change PORT in `.env` or kill process using port 5000

### CORS Error in Frontend
**Solution:** Ensure backend server is running at http://localhost:5000

### Module Not Found Error
**Solution:** Run `npm install` in the backend directory

## 📈 Performance Optimizations

- Connection pooling for database
- JWT-based stateless authentication
- Indexed database queries
- Responsive CSS with media queries
- Async/await for non-blocking operations
- Error handling and logging

## 📝 What You Can Do

### As a Candidate 👨‍💻
1. Register as a candidate
2. Browse approved job listings
3. Search and filter jobs by type, experience level
4. Apply to jobs with resume and cover letter
5. View application status
6. Track all your applications

### As an Employer 👔
1. Register as an employer
2. Post new job listings
3. View your posted jobs
4. Track application status
5. Review and accept/reject candidates
6. Manage job approvals

### As an Admin 🔑
1. View all jobs pending approval
2. Approve or reject job listings
3. Manage system operations
4. Oversee all job postings

## 🚀 Deployment Guide

### Deploy to Heroku

1. **Create Heroku app**
```bash
heroku create your-app-name
```

2. **Set environment variables**
```bash
heroku config:set JWT_SECRET=your_secret_key
heroku config:set MYSQL_HOST=your_mysql_host
```

3. **Deploy**
```bash
git push heroku main
```

### Deploy Frontend

Use any hosting service:
- **Vercel** - Easiest for static sites
- **Netlify** - GitHub integration
- **GitHub Pages** - Free hosting
- **AWS S3** - Scalable storage

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [JWT Introduction](https://jwt.io/)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Created as a complete, production-ready Job Portal System for internship submission and professional projects.

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review the database schema
3. Verify environment variables
4. Check browser console for errors
5. Review server logs

---

## ✨ Quick Start Summary

```bash
# 1. Database Setup
Create job_portal database and import schema.sql

# 2. Backend Setup
cd backend
npm install
node server.js

# 3. Frontend
Open frontend/index.html in browser

# 4. Login
Use test accounts provided above

# 5. Test Features
- Try all features as different user roles
- Use Postman to test API endpoints
- Verify database operations
```

---

**🎉 You're all set! Enjoy your Job Portal System!**

**Last Updated:** March 2024
**Version:** 1.0.0
