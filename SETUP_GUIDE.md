# Job Application Automation System - Complete Setup Guide

## Overview

This is a full-stack job application automation system that helps job seekers:
- Manage their professional profile (CV, photo, skills, experiences)
- Search for jobs from multiple sources (Naukri, LinkedIn, company websites)
- Automatically apply to relevant jobs
- Send personalized emails to HR/recruiters
- Track all applications with status updates

## Technology Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **TailwindCSS** - Styling
- **Zustand** - State management
- **React Router** - Client-side routing
- **Axios** - HTTP client

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MySQL** - Relational database
- **mysql2** - MySQL driver and query layer
- **Puppeteer** - Browser automation for web scraping
- **Cheerio** - HTML parsing
- **Nodemailer** - Email sending
- **JWT** - Authentication
- **Multer** - File upload handling
- **Bcryptjs** - Password hashing

## Prerequisites

- Node.js v16 or higher
- npm or yarn
- MySQL 8.0 or higher
- Git (for version control)

## Project Structure

```
job-automation-system/
├── backend/
│   ├── src/
│   │   ├── config/           # Database and app configuration
│   │   ├── controllers/       # Request handlers
│   │   ├── models/            # MongoDB schemas
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic
│   │   ├── middleware/        # Authentication, validation
│   │   ├── utils/             # Helper functions
│   │   └── index.js           # Server entry point
│   ├── package.json
│   ├── .env.example
│   ├── Dockerfile
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API service
│   │   ├── context/           # Zustand stores
│   │   ├── utils/             # Helper functions
│   │   ├── assets/            # Static assets
│   │   ├── App.jsx            # Root component
│   │   ├── main.jsx           # Entry point
│   │   └── styles.css         # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   ├── Dockerfile
│   └── README.md
├── docker-compose.yml
├── .gitignore
├── README.md
└── .github/
    └── copilot-instructions.md
```

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd job-automation-system
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# MySQL Connection
# MYSQL_HOST=localhost
# MYSQL_PORT=3306
# MYSQL_USER=root
# MYSQL_PASSWORD=password
# MYSQL_DATABASE=job_automation
# JWT Secret key
# JWT_SECRET=your_secret_key_here
# Email configuration (Gmail)
# SMTP_USER=your_email@gmail.com
# SMTP_PASSWORD=your_app_password

# Start development server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

### 4. MySQL Setup

#### Option A: Local MySQL

```bash
# Windows
net start MySQL80

# Mac
brew services start mysql

# Linux
sudo systemctl start mysql
```

#### Option B: Remote MySQL Server

1. Provision a MySQL database
2. Create an application user with database permissions
3. Collect the host, port, username, password, and database name
4. Update the `MYSQL_*` values in backend `.env`

### 5. Email Configuration (Gmail)

1. Enable "Less secure app access" in Gmail settings
2. Or use "App Passwords" for Gmail 2FA users
3. Update `SMTP_USER` and `SMTP_PASSWORD` in backend `.env`

## Usage Guide

### 1. Register & Login

- Navigate to `http://localhost:5173`
- Click "Register" and fill in your details
- Login with your credentials

### 2. Complete Your Profile

- Go to "Profile" page
- Fill in personal information
- Upload your CV and profile photo
- Add your skills and experiences
- Set job preferences (location, role, salary, etc.)

### 3. Search for Jobs

- Go to "Jobs" page
- Use search filters to find relevant jobs
- Click "Apply Now" to apply for jobs
- Save jobs by clicking the heart icon

### 4. Track Applications

- Go to "Dashboard" page
- View all your applications
- Update application status (Applied, Shortlisted, Rejected, etc.)
- Monitor response rate and statistics
- Bookmark important applications

### 5. Automated Features (To be implemented)

- Automatic job scraping based on your preferences
- Bulk apply to multiple jobs
- Automatic email sending to HR
- Status updates from company emails

## API Documentation

### Authentication Endpoints

```
POST   /api/auth/register      # Register new user
POST   /api/auth/login         # Login user
POST   /api/auth/logout        # Logout user
GET    /api/auth/verify        # Verify JWT token
```

### User Profile Endpoints

```
GET    /api/users/profile                # Get user profile
PUT    /api/users/profile                # Update profile
POST   /api/users/upload-photo           # Upload profile photo
POST   /api/users/upload-cv              # Upload CV
PUT    /api/users/preferences            # Update job preferences
POST   /api/users/skills                 # Add skill
POST   /api/users/experience             # Add experience
```

### Job Endpoints

```
GET    /api/jobs/search                  # Search jobs (filters: title, location, jobType, salary)
GET    /api/jobs/:id                     # Get job details
POST   /api/jobs/scrape                  # Start job scraping
GET    /api/jobs/saved                   # Get saved jobs
POST   /api/jobs/save                    # Save a job
```

### Application Endpoints

```
GET    /api/applications                 # List user applications
GET    /api/applications/:id             # Get application details
POST   /api/applications/apply           # Apply for a job
POST   /api/applications/auto-apply      # Bulk auto-apply to jobs
PUT    /api/applications/:id/status      # Update application status
GET    /api/applications/stats           # Get application statistics
PUT    /api/applications/:id/bookmark    # Bookmark/unbookmark application
```

## Docker Setup

If you have Docker installed, you can use Docker Compose to run the entire application:

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f
```

Services will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- MySQL: mysql://root:password@localhost:3306/job_automation

## Development

### File Changes During Development

Frontend auto-reloads with Vite hot module replacement. Backend requires restart when code changes (handled by nodemon).

### Adding New Features

1. **Backend**:
   - Create repository logic in `src/repositories/`
   - Create controller in `src/controllers/`
   - Create service in `src/services/` (for business logic)
   - Create routes in `src/routes/`
   - Update main `src/index.js` to register routes

2. **Frontend**:
   - Create component in `src/components/`
   - Create page in `src/pages/`
   - Add API calls in `src/services/apiService.js`
   - Create store in `src/context/store.js`
   - Add route in `src/App.jsx`

## Features to Implement

- [ ] Job scraping from Naukri, LinkedIn, and company websites
- [ ] Automatic email sending to HR/companies
- [ ] Scheduled job scraping background tasks
- [ ] Email templates and customization
- [ ] Resume parsing for automatic form filling
- [ ] Interview scheduling integration
- [ ] Analytics and reporting
- [ ] Mobile app
- [ ] Advanced job matching with ML
- [ ] Notification system (email, SMS, push)
- [ ] Multi-language support
- [ ] Dark mode

## Troubleshooting

### MySQL Connection Error

```
Error: connect ECONNREFUSED
```

Solution:
- Ensure MySQL is running
- Check the `MYSQL_*` settings in `.env`
- Verify MySQL port `3306` is accessible

### Email Sending Issues

```
Error: invalid login
```

Solution:
- Enable "Less secure app access" in Gmail
- Use app-specific password if 2FA is enabled
- Check `SMTP_USER` and `SMTP_PASSWORD` in `.env`

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::5000
```

Solution:
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or change PORT in .env
PORT=5001
```

## Contributing

1. Create a new branch for features
2. Write clean, documented code
3. Test thoroughly before committing
4. Follow the existing code style
5. Submit pull requests with detailed descriptions

## Deployment

### Deploy Backend (Heroku, Railway, Render)

1. Push to Git repository
2. Connect repository to deployment platform
3. Set environment variables
4. Deploy

### Deploy Frontend (Vercel, Netlify)

1. Build: `npm run build`
2. Deploy `dist/` folder
3. Set API URL to backend URL

## Support & Documentation

- Check backend README at `backend/README.md`
- Check frontend README at `frontend/README.md`
- API documentation in this file
- GitHub Issues for bug reports

## License

MIT License - feel free to use this project

## Contact

For questions or support, please create an issue in the repository.

---

**Happy Job Hunting!** 🚀
