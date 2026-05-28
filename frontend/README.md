# Job Automation System - Frontend

ReactJS-based frontend for the job application automation system.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Project Structure

- `src/components/` - Reusable React components
- `src/pages/` - Page components
- `src/services/` - API service layer
- `src/context/` - Zustand stores for state management
- `src/assets/` - Images, icons, and static files
- `src/styles.css` - Global styles

## Key Features

- User authentication (register/login)
- Profile management with CV and photo upload
- Job search and filtering
- Automated job applications
- Application tracking and status management
- Dashboard with statistics
- Responsive design with TailwindCSS

## Environment Variables

See `.env.example` for required configuration.

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
