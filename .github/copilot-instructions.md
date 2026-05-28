# Job Application Automation System - Development Guidelines

## Project Overview
Full-stack job application automation system built with ReactJS (frontend) and Node.js/Express (backend) with MongoDB database.

## Key Features
- **Profile Management**: User profile with CV, photo, experiences, and job preferences
- **Job Scraping**: Automatic job search from Naukri, LinkedIn, and company websites
- **Automated Applications**: Send applications and emails to HR/companies automatically
- **Dashboard**: Track all applications and their status in real-time

## Architecture
```
├── backend/          # Node.js/Express API server
│   ├── src/
│   │   ├── routes/           # API routes
│   │   ├── controllers/       # Request handlers
│   │   ├── models/            # MongoDB schemas
│   │   ├── services/          # Business logic
│   │   ├── middleware/        # Custom middlewares
│   │   ├── config/            # Configuration files
│   │   └── index.js           # Server entry point
│   └── package.json
├── frontend/         # ReactJS application
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API service calls
│   │   ├── context/           # Context providers
│   │   ├── assets/            # Images, icons
│   │   ├── App.jsx            # Root component
│   │   └── main.jsx           # Entry point
│   └── package.json
└── README.md

```

## Technology Stack
- **Frontend**: React 18, Vite, TailwindCSS, Zustand (state management)
- **Backend**: Node.js, Express, MongoDB, Mongoose
- **Scraping**: Puppeteer, Cheerio
- **Email**: Nodemailer
- **File Upload**: Multer
- **Authentication**: JWT

## Development Setup
1. Install Node.js (v16+) and MongoDB
2. Install backend dependencies: `cd backend && npm install`
3. Install frontend dependencies: `cd frontend && npm install`
4. Configure `.env` files from `.env.example`
5. Start backend: `npm run dev` (in backend folder)
6. Start frontend: `npm run dev` (in frontend folder)

## API Endpoints (To be created)
- `/api/auth/*` - Authentication
- `/api/users/*` - User profile management
- `/api/cv/*` - CV management
- `/api/jobs/*` - Job listing and search
- `/api/applications/*` - Application tracking
- `/api/scrape/*` - Job scraping endpoints

## Development Best Practices
- Use ES6+ syntax
- Follow REST API conventions
- Implement proper error handling
- Add input validation for all API endpoints
- Use environment variables for configuration
- Write meaningful commit messages
- Keep components small and focused
- Use custom hooks for reusable logic

## Next Steps
- [ ] Initialize backend server with Express
- [ ] Setup MongoDB connection and schemas
- [ ] Create authentication system (JWT)
- [ ] Implement user profile management API
- [ ] Build job scraping service
- [ ] Create automated email sending service
- [ ] Build React components for profile management
- [ ] Create job search and listing UI
- [ ] Build application tracking dashboard
- [ ] Implement automated application submission

## Testing
- Backend: Jest + Supertest for API testing
- Frontend: Vitest for component testing

## Environment Variables
All sensitive data should be stored in `.env` files (not committed to repository).
