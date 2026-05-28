# Job Automation System - Backend

Node.js/Express backend for the job application automation system.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Project Structure

- `src/config/` - MySQL connection bootstrap and schema initialization
- `src/controllers/` - Request handlers
- `src/repositories/` - MySQL data access helpers
- `src/routes/` - API route definitions
- `src/services/` - Business logic (scraping, email, etc.)
- `src/middleware/` - Custom middlewares (auth, validation, etc.)

## Key Features

- User authentication with JWT
- User profile management (personal info, CV, photo)
- Job scraping from Naukri, LinkedIn, and company websites
- Automated job applications and email sending
- Application tracking and status management
- File upload handling (CV, photos)
- RESTful API with proper error handling

## Environment Variables

See `.env.example` for required configuration.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/verify` - Verify JWT token

### User Profile
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/upload-photo` - Upload profile photo
- `POST /api/users/upload-cv` - Upload CV
- `PUT /api/users/preferences` - Update job preferences
- `POST /api/users/skills` - Add skill
- `POST /api/users/experience` - Add experience

### Jobs
- `GET /api/jobs/search` - Search jobs with filters
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs/scrape` - Start job scraping
- `GET /api/jobs/saved` - Get saved jobs
- `POST /api/jobs/save` - Save a job

### Applications
- `GET /api/applications` - List user applications
- `GET /api/applications/:id` - Get application details
- `POST /api/applications/apply` - Apply for a job
- `POST /api/applications/auto-apply` - Bulk auto-apply to jobs
- `PUT /api/applications/:id/status` - Update application status
- `GET /api/applications/stats` - Get application statistics
- `PUT /api/applications/:id/bookmark` - Bookmark/unbookmark application

## Scripts

- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm test` - Run tests

## Database

MySQL with `mysql2`. Update the `MYSQL_*` variables in `.env` to connect to your database.

## Third-party Integrations

- **Email**: Nodemailer (configured for Gmail)
- **Web Scraping**: Puppeteer and Cheerio
- **File Upload**: Multer
- **Password Hashing**: Bcryptjs
- **Authentication**: JWT
