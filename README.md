# FarmSecure Biosecurity Portal

Premium full-stack web application for farm biosecurity management in India. It uses HTML, CSS, vanilla JavaScript, Node.js, Express, MySQL, Chart.js, Lucide icons, and Anthropic Claude Sonnet 4.

## Features

- Public landing page styled after the FarmZen reference
- JWT auth with httpOnly cookies and bcrypt password hashing
- Farm profile, livestock, antimicrobial, visitor, sanitation, dashboard, and AI insight modules
- Parameterized MySQL queries for all database access
- Claude-powered AI insights with 10 requests/hour per user rate limit
- Toasts, loading buttons, empty states, responsive sidebar, and mobile navigation

## Setup

1. Install Node.js 18+ and MySQL.
2. Install dependencies:

```bash
npm install
```

3. Create and seed the database:

```bash
mysql -u root -p < server/db/schema.sql
```

4. Update `.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=farmsecure
JWT_SECRET=your_jwt_secret_here
ANTHROPIC_API_KEY=your_anthropic_key_here
PORT=3000
```

5. Start the server:

```bash
npm start
```

Open `http://localhost:3000`.

On Windows, if `npm` is not recognized, double-click `start-server.bat` or run:

```powershell
.\start-server.bat
```

If you want the server to restart automatically when it stops, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\keep-server-running.ps1
```

Keep that terminal open while using the website.

## Seed Login

The schema includes sample users. Use:

- Email: `asha@example.com`
- Password: `password`

## Project Structure

```text
public/
  css/
  js/
  pages/
server/
  db/
  middleware/
  routes/
  server.js
```

## AI Notes

`POST /api/ai-insights` collects the logged-in user's farm profile, livestock, antimicrobial, visitor, and sanitation records, builds the required agricultural biosecurity prompt, and calls `claude-sonnet-4-20250514`.
