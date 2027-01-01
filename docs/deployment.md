# Deployment

## Same-origin deployment

This is the simplest deployment mode. Frontend static files and backend API are served from one HTTPS origin.

1. Set backend `NODE_ENV=production`.
2. Set `CORS_ORIGINS` to the public frontend origin.
3. Leave `REACT_APP_API_URL` blank.
4. Build frontend with `npm --prefix frontend run build`.
5. Start backend with `npm start`.
6. Confirm backend serves `frontend/build`.

Example:

```env
NODE_ENV=production
CORS_ORIGINS=https://chat.example.com
COOKIE_SAME_SITE=strict
```

```env
REACT_APP_API_URL=
```

## Separate frontend/backend domains

1. Set frontend `REACT_APP_API_URL` to the backend HTTPS origin.
2. Set backend `CORS_ORIGINS` to the frontend HTTPS origin.
3. Set `COOKIE_SAME_SITE=none`.
4. Keep HTTPS enabled on both domains.
5. Build and deploy frontend.
6. Restart backend.

Example:

```env
REACT_APP_API_URL=https://api.example.com
REACT_APP_SOCKET_URL=https://api.example.com
```

```env
CORS_ORIGINS=https://chat.example.com
COOKIE_SAME_SITE=none
NODE_ENV=production
```

`SameSite=None` cookies require HTTPS and `Secure`.

## Hosting requirements

- Persistent Node.js server
- WebSocket/Socket.IO support
- Reverse proxy support if using Nginx/Caddy
- MongoDB network access
- HTTPS certificate
- Environment variable support

Simple PHP-only/shared free hosting may not support this application. A Node-capable VPS or Node-supported hosting service is recommended.

## Reverse proxy

If Nginx/Caddy proxies the app:

- Forward `/api/*` to Node
- Forward Socket.IO `/socket.io/*` to Node
- Enable WebSocket upgrade headers
- Preserve host/protocol headers
- Use HTTPS at the public edge

If frontend and backend are served by the same Express server, `/api`, `/socket.io`, and static frontend files can share one public origin.
