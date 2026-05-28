# Job Application Automation System

Automate your job search and application process with intelligent job scraping and automated submissions.

## Overview

This application helps job seekers by:
- **Creating a comprehensive profile** with CV, experiences, skills, and job preferences
- **Finding relevant jobs** by scraping Naukri, LinkedIn, and company websites
- **Automatically applying** to matching jobs and sending emails to HR/recruiters
- **Tracking applications** with real-time status updates and analytics

## Features

### 1. Profile Management
- Upload and manage personal details (name, email, phone, location)
- Upload profile photo and multiple CVs
- Add work experiences with duration and descriptions
- List technical skills with proficiency levels
- Set job preferences (location, role, salary expectations, job type)

### 2. Job Search & Scraping
- Search for jobs based on role, location, experience, and salary
- Integration with:
  - Naukri (India's largest job portal)
  - LinkedIn Jobs
  - Company official websites
- Fetch complete job details:
  - Job title, company, location
  - Salary range, job level, experience required
  - Job description, responsibilities
  - Company website, HR email, official contact
  - Remote/Hybrid/On-site status

### 3. Automated Application & Email
- Automatically fill and submit applications
- Generate personalized emails to HR/recruiters
- Email templates with cover letters
- Track application status (pending, submitted, viewed, shortlisted, rejected)
- Bulk application with rate limiting

### 4. Dashboard & Analytics
- Real-time tracking of all applications
- Application status pipeline view
- Statistics and insights:
  - Total applications sent
  - Response rate
  - Job listings saved
  - Status breakdown (pending, applied, in-progress, shortlisted)
- Filter and search applications
- Email activity log

## Project Structure

```
├── backend/                    # Node.js/Express API
│   ├── src/
│   │   ├── config/            # Database and email config
│   │   ├── controllers/        # Request handlers
│   │   ├── models/             # MongoDB schemas
│   │   ├── routes/             # API routes
│   │   ├── services/           # Business logic (scraping, email, etc.)
│   │   ├── middleware/         # Auth, validation, error handling
│   │   └── index.js            # Server entry point
│   ├── .env.example            # Environment variables template
│   └── package.json
│
├── frontend/                   # ReactJS application
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API client service
│   │   ├── context/            # Global state context
│   │   ├── assets/             # Images, icons, styles
│   │   ├── App.jsx             # Root component
│   │   └── main.jsx            # React entry point
│   ├── .env.example
│   ├── vite.config.js          # Vite configuration
│   ├── tailwind.config.js      # TailwindCSS config
│   └── package.json
│
└── README.md
```

## Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Client-side routing
- **Zustand** - State management
- **TailwindCSS** - Styling
- **Axios** - HTTP client
- **Formik & Yup** - Form validation
- **React Dropzone** - File uploads
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MySQL** - Relational database
- **mysql2** - MySQL driver and query layer
- **Puppeteer** - Browser automation for scraping
- **Cheerio** - HTML parsing
- **Nodemailer** - Email sending
- **Multer** - File uploads
- **JWT** - Authentication
- **Bcrypt** - Password hashing

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MySQL 8.0 or higher

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`
The backend API will be available at `http://localhost:5000`

## Configuration

### Environment Variables

**Backend (.env)**
```
PORT=5000
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=password
MYSQL_DATABASE=job_automation
JWT_SECRET=your_secret_key
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
```

**Frontend (.env)**
```
VITE_API_URL=/api
VITE_API_PROXY_TARGET=http://localhost:5000
```

## Usage

### 1. Create Profile
- Login/Register
- Fill personal information
- Upload CV and photo
- Add experiences and skills
- Set job preferences

### 2. Configure Job Search
- Select job roles
- Choose locations
- Set experience level
- Define salary range
- Select job type (remote, hybrid, on-site)

### 3. Start Automation
- Click "Find & Apply" or schedule automatic searches
- System scrapes jobs from configured sources
- Automatically applies to matching jobs
- Sends personalized emails to HR

### 4. Track Progress
- View all applications in dashboard
- Monitor status changes
- View email logs
- Analyze success metrics

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/verify` - Verify token

### User Profile
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/upload-cv` - Upload CV
- `POST /api/users/upload-photo` - Upload photo

### Experience Management
- `GET /api/users/experiences` - List experiences
- `POST /api/users/experiences` - Add experience
- `PUT /api/users/experiences/:id` - Update experience
- `DELETE /api/users/experiences/:id` - Delete experience

### Jobs
- `GET /api/jobs/search` - Search jobs
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs/save` - Save job
- `GET /api/jobs/saved` - Get saved jobs

### Applications
- `GET /api/applications` - List applications
- `POST /api/applications/apply` - Apply for job
- `GET /api/applications/:id` - Get application details
- `PUT /api/applications/:id/status` - Update status

### Job Scraping
- `POST /api/scrape/start` - Start job scraping
- `GET /api/scrape/status` - Get scraping status
- `POST /api/scrape/automate` - Start automation

## Development

### Running Tests
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm run test
```

### Building for Production
```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

## Troubleshooting

### MySQL Connection Issues
- Ensure MySQL is running
- Check the `MYSQL_*` settings in `.env`
- Verify firewall rules for port `3306`

### Email Sending Issues
- Enable "Less secure app access" for Gmail
- Use app-specific password instead of account password
- Check SMTP settings in .env

### Job Scraping Issues
- Websites may have changed their structure
- Update CSS selectors in scraping service
- Handle rate limiting with delays
- Check if website blocks automated access

## Contributing

1. Create a new branch for features
2. Write clean, documented code
3. Test thoroughly before committing
4. Follow the project structure
5. Submit pull requests with description

## Future Enhancements

- [ ] Machine learning for job matching
- [ ] WhatsApp/Telegram notifications
- [ ] Resume builder
- [ ] Interview preparation module
- [ ] Salary negotiation assistant
- [ ] Mobile app
- [ ] Advanced analytics and reporting
- [ ] Multi-language support

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.

---

**Happy Job Hunting!** 🚀
"# Job-Automation-System" 
