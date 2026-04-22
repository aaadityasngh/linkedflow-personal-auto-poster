# LinkedFlow Personal Auto Poster

LinkedFlow is a local desktop-first web app that lets one personal user create, save, schedule, and publish LinkedIn posts automatically with a persistent local browser session.

It is built for a single account, local-only storage, and low-frequency publishing: one post per day.

![LinkedFlow dashboard](docs/screenshots/dashboard.png)

## What It Does

- Create a single LinkedIn post.
- Bulk import up to 30 posts with `---` as the separator.
- Generate 30 local template-based draft posts from a topic.
- Assign one pending post per day from a chosen start date and posting time.
- Save LinkedIn browser cookies locally.
- Reuse the saved browser profile for scheduled publishing.
- Run the next post immediately with `Post Now`.
- Retry failed posts.
- Track post status: `pending`, `posting`, `posted`, `failed`.
- Store activity logs locally.
- Toggle visible/headless browser mode.
- Export posts as JSON.
- Use dark mode.

## Screenshots

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Create Posts

![Create posts](docs/screenshots/create-posts.png)

### Post Library

![Post library](docs/screenshots/post-library.png)

### Scheduler

![Scheduler](docs/screenshots/scheduler.png)

### Settings

![Settings](docs/screenshots/settings.png)

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router
- UI: local shadcn-style components, lucide-react, sonner, framer-motion
- Backend: Node.js, Express
- Database: SQLite
- Browser automation: Playwright
- Scheduler: node-cron
- Utilities: date-fns, uuid

## Requirements

- Node.js 20 or newer
- npm
- Linux, macOS, or Windows with a graphical desktop session
- A LinkedIn account with email/password login enabled

Google sign-in is not recommended for the connection flow. Google often blocks automation-controlled browsers with the message:

```text
Couldn’t sign you in
This browser or app may not be secure.
```

If your LinkedIn account was created with Google, set or reset a LinkedIn password first, then connect with LinkedIn email/password.

## Install

From the project folder:

```bash
npm install
npx playwright install chromium
```

## Run Locally

```bash
npm run dev
```

Open:

```text
http://localhost:4173
```

Keep this terminal running. The daily scheduler runs inside the local Node server.

To stop the app:

```bash
Ctrl+C
```

## First-Time Setup

1. Open `http://localhost:4173/settings`.
2. Click `Reset Cookies` if you previously attempted login and it failed.
3. Click `Connect LinkedIn`.
4. A visible browser window opens.
5. Login with LinkedIn email/password.
6. Do not use `Continue with Google`.
7. Do not close the browser manually.
8. Wait until LinkedFlow saves the session and closes the browser automatically.
9. Create posts.
10. Assign a schedule.
11. Leave `npm run dev` running when you want automatic posting to work.

## Daily Workflow

1. Go to Create.
2. Add posts manually, bulk import posts, or generate drafts from a topic.
3. Go to Scheduler.
4. Choose a start date.
5. Choose a posting time.
6. Click `Assign Schedule`.
7. Check Library for post status.
8. Check Logs for publishing activity.

## Bulk Import Format

Use `---` on its own line between posts:

```text
First LinkedIn post content.

---

Second LinkedIn post content.

---

Third LinkedIn post content.
```

LinkedFlow stores up to 30 posts.

## Publishing Behavior

Cron runs every minute and checks for:

```text
scheduled_date <= now
status = pending
```

If a post is due, LinkedFlow:

1. Opens the local Playwright browser profile.
2. Loads saved LinkedIn cookies.
3. Opens the LinkedIn feed.
4. Waits a randomized delay.
5. Opens the post composer.
6. Inserts the post content.
7. Waits another randomized delay.
8. Clicks Post.
9. Updates the SQLite database.
10. Writes an activity log.

Automatic cron publishing is limited to one posted item per day.

Manual `Post Now` can publish the next pending or failed post immediately.

## Local Storage

All durable data stays on your machine:

```text
storage/linkedflow.sqlite       SQLite database
storage/cookies.json            LinkedIn browser cookies
storage/browser-profile         Persistent Playwright browser profile
```

These paths are ignored by git.

## Database Schema

### posts

```sql
id TEXT PRIMARY KEY
content TEXT
scheduled_date TEXT
status TEXT
category TEXT
posted_at TEXT
created_at TEXT
updated_at TEXT
```

### settings

```sql
id INTEGER PRIMARY KEY
posting_time TEXT
headless BOOLEAN
min_delay INTEGER
max_delay INTEGER
```

### logs

```sql
id TEXT PRIMARY KEY
message TEXT
post_id TEXT
result TEXT
created_at TEXT
```

## API Routes

### Posts

```text
GET    /api/posts
POST   /api/posts
PUT    /api/posts/:id
DELETE /api/posts/:id
POST   /api/posts/:id/retry
```

### Scheduler

```text
POST /api/scheduler/assign
POST /api/scheduler/run
```

### Logs

```text
GET /api/logs
```

### Settings

```text
GET /api/settings
PUT /api/settings
```

### LinkedIn Session

```text
GET  /api/linkedin/status
POST /api/linkedin/connect
POST /api/linkedin/reset
```

### Health

```text
GET /api/health
```

## Scripts

```bash
npm run dev      # Express + Vite middleware on http://localhost:4173
npm run build    # Build the production frontend bundle
npm run preview  # Serve the built frontend through Express
npm run lint     # Run ESLint
```

## Browser Options

By default, LinkedFlow uses Playwright's bundled Chromium. This is the most reliable option on this project.

If you want to try an installed system Chrome or Chromium binary:

```bash
LINKEDFLOW_USE_SYSTEM_CHROME=1 npm run dev
```

If you need to point to a specific browser:

```bash
LINKEDFLOW_USE_SYSTEM_CHROME=1 LINKEDFLOW_CHROME_PATH=/path/to/chrome npm run dev
```

If system Chrome crashes with `SIGTRAP`, use the default bundled Chromium again:

```bash
npm run dev
```

## Troubleshooting

### Google says the browser is not secure

Do not use `Continue with Google` inside the automation browser. Use LinkedIn email/password.

If you do not have a LinkedIn password:

1. Open LinkedIn in your normal browser.
2. Click `Forgot password?`.
3. Use the same email as your Google account.
4. Set a LinkedIn password.
5. Return to LinkedFlow and connect with email/password.

### Connect LinkedIn opens a browser but never connects

1. Keep the browser open after login.
2. Wait for LinkedFlow to close the browser automatically.
3. If it still fails, click `Reset Cookies`.
4. Click `Connect LinkedIn` again.

### Browser launch error or missing Chromium

Run:

```bash
npx playwright install chromium
```

Then restart:

```bash
npm run dev
```

### The UI says connected after a failed login

The app checks for LinkedIn's saved auth cookie before reporting connected. If you still see an incorrect connected state, click `Reset Cookies` in Settings and reconnect.

### Scheduler does not publish

Check:

- The local server is still running.
- The post status is `pending`.
- The scheduled date/time is in the past or current minute.
- LinkedIn session status is connected.
- Logs page for failures.

### LinkedIn selectors changed

LinkedFlow uses Playwright role and text selectors where possible. If LinkedIn changes composer labels, update the selectors in:

```text
server/linkedinAutomation.js
```

## Safety Notes

- This is a personal local automation tool, not a multi-user SaaS app.
- Cookies are never sent to a remote server by this app.
- Keep automation low frequency.
- The default scheduler publishes only one post per day.
- Visible browser mode is useful for debugging.

## Project Structure

```text
server/
  cron.js                 node-cron scheduler
  db.js                   SQLite schema and queries
  index.js                Express API and Vite middleware
  linkedinAutomation.js   Playwright login and posting automation
  paths.js                Local storage paths
  postingService.js       Publishing orchestration

src/
  api/client.js           Frontend API client
  components/             Layout and reusable UI components
  context/AppContext.jsx  App data/state actions
  lib/utils.js            Formatting and helpers
  pages/                  Dashboard, Create, Library, Scheduler, Logs, Settings, Setup

docs/screenshots/         README screenshots
storage/                  Local ignored runtime data
```

## GitHub Setup

If GitHub CLI is installed and authenticated:

```bash
git init
git add .
git commit -m "Initial LinkedFlow app"
gh repo create linkedflow-personal-auto-poster --private --source=. --remote=origin --push
```

If the GitHub CLI is not installed:

1. Create a private repo named `linkedflow-personal-auto-poster` on GitHub.
2. Run:

```bash
git init
git add .
git commit -m "Initial LinkedFlow app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/linkedflow-personal-auto-poster.git
git push -u origin main
```
