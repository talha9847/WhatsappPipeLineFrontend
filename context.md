# WhatsappPipeLineFrontend — Frontend Context

React 19 + Vite 8 + React Router 7 + Tailwind CSS 4 + Axios + lucide-react. Dev proxy: `/api` -> `http://localhost:5000`.

## Entry
- `main.jsx` wraps `App` in `AuthProvider`.
- `context/authContext.jsx` — `GET /api/auth/me` (credentials) on mount; exposes `{ user, setUser, loading }`.
- `App.jsx` routes: `/` LandingPage, `/messages`, `/post`, `/trafficlog`, `/logs`, `/signin`, `/callback`, `*` NotFound.

## Pages (`src/components`)
- `MessagePage.jsx` (`/messages`) — parsed WhatsApp transport feed. Debounced server-side filters (source/destination/vehicle/contact/type/status), sort, pagination, desktop feed + mobile cards, FAB create-post with auth gate + 3s redirect.
- `PostPage.jsx` (`/post`) — community posts, hashtag parsing, search q/userId/hashtag, create-post modal.
- `OAuth.jsx` (`/signin`) — Google OAuth via `window.location -> /api/auth/google`.
- `AuthCallback.jsx` (`/callback`) — exchanges code, stores token, redirects `/dashboard` (route missing).
- `TrafficLog.jsx` (`/logs`), `DailyTrafficLog.jsx` (`/trafficlog`) — traffic analytics, client-side filter/sort/paginate.
- `Sidebar.jsx`, `Navbar.jsx`, `DashboardNavbar.jsx` — dark "SmartRide" chrome.

## Landing (`src/front`)
`LandingPage` = Navbar, HomeSection, AboutSection, Features, Audience, ContactSection, Footer.

## Known issues
- `MessagePage.jsx` `handleLogout` uses `setUser` not destructured -> logout broken.
- `PostPage.jsx` redundant `setCreatingPost(true)` before finally.
- `AuthCallback` redirects to `/dashboard` (no route).
- No `.env` example though code reads `VITE_API_BASE_URL`.

## Env vars
`VITE_API_BASE_URL` (optional; defaults to relative `/api` via proxy).