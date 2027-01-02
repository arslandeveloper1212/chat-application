# Installation

## Requirements

- Node.js 18.14 or newer
- npm
- MongoDB database
- Cloudinary account for profile picture uploads
- LiveKit account for video calls
- HTTPS deployment for production cookies and browser media permissions

## Install

From the project root:

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

## Environment

Copy the examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

On Windows Command Prompt, use:

```bat
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

Fill all required backend values:

- `MONGO_DB_URI`: MongoDB connection string
- `JWT_SECRET`: long random secret
- `CLOUDINARY_URL`: Cloudinary URL, or use individual Cloudinary variables
- `LIVEKIT_URL`: LiveKit WebSocket URL
- `LIVEKIT_API_KEY`: LiveKit API key
- `LIVEKIT_API_SECRET`: LiveKit API secret
- `CORS_ORIGINS`: comma-separated frontend origins for separate-domain deployment
- `COOKIE_SAME_SITE`: `strict`, `lax`, or `none`
- `NODE_ENV`: `development` locally, `production` for deployment

For same-origin deployment, leave `REACT_APP_API_URL` blank. For separate frontend/backend domains, set it to the backend origin.

## Run locally

Start backend:

```bash
cd backend
npm run server
```

Start frontend in another terminal:

```bash
cd frontend
npm start
```

Frontend default URL: `http://localhost:3000`
Backend default URL: `http://localhost:5000`

## Build production frontend

```bash
cd frontend
npm run build
```

The build output is created in `frontend/build`.
