# Web Security Scanner & Risk Analyzer

A full-stack security scanning tool built with Node.js, Express.js, MongoDB Atlas, and a modular vanilla JavaScript frontend. It uses a service layer for URL validation, header analysis, SSL certificate inspection, and risk scoring.

## Features

- URL validation and normalization
- Security header inspection
- HTTPS and SSL certificate analysis
- Risk score out of 100
- Low / Medium / High risk classification
- Recommendations generator
- Scan history storage in MongoDB Atlas
- Responsive dark UI with cards, loader, and toast notifications

## Project Structure

- `backend/src/`
  - `config/` - database connection
  - `controllers/` - request handlers
  - `middleware/` - error handling
  - `models/` - Mongoose scan model
  - `routes/` - API route definitions
  - `services/` - business logic and scan modules
- `frontend/`
  - `pages/` - static UI pages
  - `css/` - dark theme styles
  - `js/` - client-side logic

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `backend/.env.example` to `backend/.env` and update the values.

```bash
cp backend/.env.example backend/.env
```

Example values:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/web-security-scanner?retryWrites=true&w=majority
PORT=5000
```

### 3. Run the backend server

```bash
npm run dev
```

Then open `http://localhost:5000` in your browser.

## API Endpoints

- `POST /api/scans` - create a new security scan
- `GET /api/scans` - list saved scan reports
- `GET /api/scans/:id` - get a single report
- `DELETE /api/scans/:id` - delete a saved report

## MongoDB Atlas Setup

1. Create a MongoDB Atlas account at https://www.mongodb.com/cloud/atlas.
2. Create a new free cluster and database.
3. Add a database user with a secure password.
4. Add your IP address or allow access from anywhere while testing.
5. Copy the connection string and set it in `backend/.env` as `MONGODB_URI`.
6. Use a database name like `web-security-scanner`.

## Render Deployment Guide

1. Create a new web service on Render.
2. Connect your GitHub repository to Render.
3. Use the root `package.json` for build and start commands.
4. Set the environment variables in Render:
   - `MONGODB_URI`
   - `PORT` (optional, Render sets this automatically)
5. Set the build command to:

```bash
npm install
```

6. Set the start command to:

```bash
npm start
```

7. Deploy and visit the live URL.

## Notes

- The frontend is served by Express from the `frontend` folder.
- The server uses `helmet` for secure HTTP headers and custom middleware for error handling.
- Scan reports are stored in MongoDB with timestamps for history.

## License

MIT
