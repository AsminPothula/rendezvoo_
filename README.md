# Event Management Platform

A comprehensive event management platform with role-based access for attendees, speakers, and event organizers (admins). Built with React, Express, TypeScript, and MongoDB.

## Features

### For Attendees
- Browse and register for events
- View tickets with QR codes
- Submit event feedback and ratings
- Manage event registrations

### For Speakers
- Create and manage speaker profiles
- Accept/decline session invitations
- Upload presentation materials
- Apply to speak at events
- Track session schedules

### For Event Organizers (Admins)
- Create and manage events with multiple sessions
- Assign speakers to sessions
- Scan QR codes for attendee check-ins
- Export registration data (JSON/CSV)
- View analytics dashboard
- Manage event capacity and ticket types

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **MongoDB** (v6 or higher)
- **npm** or **yarn**

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd event-management-platform
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/event-platform
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event-platform

# JWT Secret (change this to a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Session Secret (change this to a random string)
SESSION_SECRET=your-super-secret-session-key-change-this

# Server Configuration
NODE_ENV=development
PORT=5000
```

**Important:** Replace the secret keys with your own secure random strings in production.

### 4. Start MongoDB

If using local MongoDB:

```bash
# On macOS (using Homebrew)
brew services start mongodb-community

# On Linux (using systemd)
sudo systemctl start mongod

# On Windows
# Start MongoDB from Services or run mongod.exe
```

If using MongoDB Atlas:
- Create a free cluster at [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Get your connection string and update `MONGODB_URI` in `.env`

### 5. Run the Application

```bash
npm run dev
```

The application will start on [http://localhost:5000](http://localhost:5000)

## Running Tests

### Selenium End-to-End Tests

The project includes comprehensive Selenium tests for all user workflows.

#### Prerequisites for Testing
- Chrome/Chromium browser installed
- ChromeDriver (automatically managed in Replit environment)

#### Run All Tests
```bash
node tests/selenium/run-all-tests.cjs
```

#### Run Individual Test Suites
```bash
# Authentication tests
node tests/selenium/auth.test.cjs

# Admin workflow tests
node tests/selenium/admin.test.cjs

# Attendee workflow tests
node tests/selenium/attendee.test.cjs

# Speaker workflow tests
node tests/selenium/speaker.test.cjs
```

Test screenshots are saved to `tests/selenium/screenshots/` for debugging.

## Project Structure

```
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/        # shadcn/ui components
│   │   │   ├── auth/      # Authentication components
│   │   │   ├── admin/     # Admin-specific components
│   │   │   └── layout/    # Layout components
│   │   ├── pages/         # Page components
│   │   │   ├── admin/     # Admin dashboard pages
│   │   │   ├── attendee/  # Attendee dashboard pages
│   │   │   └── speaker/   # Speaker dashboard pages
│   │   ├── lib/           # Utility functions
│   │   └── hooks/         # Custom React hooks
│   └── index.html
│
├── server/                 # Express backend
│   ├── models/            # Mongoose schemas
│   ├── routes/            # API route handlers
│   ├── middleware/        # Custom middleware
│   └── index.ts           # Server entry point
│
├── shared/                # Shared code between client and server
│   └── schema.ts          # Zod validation schemas
│
├── tests/                 # Test suites
│   └── selenium/         # Selenium WebDriver tests
│       ├── auth.test.cjs
│       ├── admin.test.cjs
│       ├── attendee.test.cjs
│       ├── speaker.test.cjs
│       └── test-utils.cjs
│
└── uploads/              # File uploads directory
```

## Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Wouter** - Lightweight routing
- **TanStack Query** - Server state management
- **shadcn/ui** - Component library (Radix UI + Tailwind)
- **Tailwind CSS** - Styling

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Multer** - File uploads

### Testing
- **Selenium WebDriver** - End-to-end testing
- **ChromeDriver** - Browser automation

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Sign in
- `POST /api/auth/logout` - Sign out
- `GET /api/auth/me` - Get current user

### Events (Public)
- `GET /api/events/upcoming` - List upcoming events
- `GET /api/events/past` - List past events
- `GET /api/events/:id` - Get event details

### Admin Routes
- `GET /api/admin/events` - List admin's events
- `POST /api/admin/events` - Create event
- `PUT /api/admin/events/:id` - Update event
- `DELETE /api/admin/events/:id` - Delete event
- `POST /api/admin/events/:id/sessions` - Add session
- `GET /api/admin/registrations/:eventId` - Get registrations
- `GET /api/admin/analytics` - Get analytics data

### Attendee Routes
- `POST /api/registrations` - Register for event
- `GET /api/registrations/my` - My registrations
- `POST /api/feedback` - Submit feedback

### Speaker Routes
- `GET /api/speaker/profile` - Get/create profile
- `PUT /api/speaker/profile` - Update profile
- `GET /api/speaker/invitations` - List invitations
- `PUT /api/speaker/invitations/:id` - Respond to invitation
- `GET /api/speaker/sessions` - My sessions
- `POST /api/speaker/applications` - Apply to speak

## User Roles

The platform supports three user roles, selected during signup:

1. **Attendee** - Can browse events, register, view tickets, and submit feedback
2. **Speaker** - Can manage profile, accept invitations, and upload materials
3. **Admin (Event Organizer)** - Can create events, manage sessions, and view analytics

## Development

### Build for Production

```bash
npm run build
```

This creates optimized builds in:
- `dist/public` - Frontend bundle
- `dist/server` - Backend bundle

### Run Production Build

```bash
npm start
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongosh` (should connect successfully)
- Check `MONGODB_URI` in `.env` is correct
- For Atlas: verify IP whitelist and credentials

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### Dependencies Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Test Failures
- Ensure the dev server is running before tests
- Check `tests/selenium/screenshots/` for visual debugging
- Verify ChromeDriver version matches Chrome/Chromium version

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Open an issue on GitHub
- Check the troubleshooting section above
- Review test files for usage examples

## Acknowledgments

- Built with [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- QR codes powered by [qrcode.react](https://github.com/zpao/qrcode.react)
