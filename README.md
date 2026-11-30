# Campus Refill — Full-stack project (LPU, INT335 / P16)

A responsive React + Vite application with an Express REST API and optional MongoDB persistence. The feature scope follows the Campus Refill Design Thinking report: home/search, refill directory, block filtering, interactive campus-layout markers, station details, and feedback/reporting.

## What is included

- Responsive student-facing dashboard.
- Refill directory with keyword search and academic-block filter.
- Clickable schematic campus map and station markers.
- Station detail view and report-a-problem action.
- Feedback form with server-side validation.
- Express API and MongoDB persistence (in-memory demo mode if MongoDB is not configured).
- Deployment configuration for Vercel (frontend) and Render (API).

## Important: accuracy of campus data

The source report explicitly identifies Block 25, Block 26, Block 34 and “Water Point A — Block 26, Ground Floor” as examples for its wireframe. It also says actual campus locations must be checked before they are presented as verified facilities. Therefore, the included four station records are illustrative demo data, marked “To be verified”. The map is a schematic layout, not an official or surveyed LPU map; marker positions are not GPS coordinates. Replace these records only after on-campus field verification. Do not present the sample points as confirmed working water facilities.

## Requirements

- Node.js 18 or newer (Node 20 LTS recommended)
- npm
- MongoDB Atlas or local MongoDB (optional for local demo; recommended for persistent feedback)

## Run locally

1. Extract this ZIP and open a terminal in the `campus-refill` directory.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start frontend and backend together:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173`.

The frontend uses Vite's `/api` proxy to the Express server at port 5000. Without `MONGO_URI`, the API runs with in-memory demo records. Feedback submitted in demo mode is not permanent and is lost when the server restarts.

## Enable persistent database storage

1. Create a MongoDB Atlas database and database user.
2. Copy `.env.example` to `.env`.
3. Set `MONGO_URI` to the Atlas connection string, including the database name `campus_refill`.
4. Set `CLIENT_ORIGIN=http://localhost:5173` for local development.
5. Restart the server.

Never commit `.env` or expose your MongoDB password in frontend code, screenshots, GitHub, or public messages. The `.gitignore` excludes `.env`.

## Production deployment (recommended split hosting)

The frontend and API are deployed separately because the Express server uses a persistent Node process.

### 1. Push the project to GitHub

Create a new empty GitHub repository, then run these commands from this project directory (replace the URL):

```bash
git init
git add .
git commit -m "Prepare Campus Refill full-stack project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/campus-refill.git
git push -u origin main
```

### 2. Deploy the API on Render

- Create a **Web Service** and connect the repository.
- Runtime: **Node**.
- Build command: `npm install`.
- Start command: `npm start`.
- Health check path: `/api/health`.
- Add environment variables:
  - `NODE_ENV` = `production`
  - `MONGO_URI` = your MongoDB Atlas connection string
  - `CLIENT_ORIGIN` = your exact Vercel site origin, e.g. `https://campus-refill.vercel.app` (no trailing slash)
- Deploy, then verify `https://YOUR-API.onrender.com/api/health` returns JSON with `ok: true`.

You can also use the included `render.yaml` as a starting point. Set the secret values in Render's dashboard; do not put credentials in the YAML file.

### 3. Deploy the frontend on Vercel

- Import the same GitHub repository into Vercel.
- Framework preset: **Vite**.
- Build command: `npm run build`.
- Output directory: `dist`.
- Add environment variable `VITE_API_URL` = your Render service origin, e.g. `https://campus-refill-api.onrender.com` (no `/api` suffix).
- Deploy.

After Vercel assigns the final domain, update Render's `CLIENT_ORIGIN` to that exact origin and redeploy the API. If you use a custom domain, add that origin too; multiple origins can be comma-separated.

### 4. Verify the deployed project

- Open the Vercel URL on desktop and mobile.
- Confirm the API status appears as connected/demo data.
- Search a block and a station name.
- Open the directory, select a marker, and view station details.
- Submit a test feedback report and confirm the success message.
- Confirm feedback persists after an API restart when MongoDB is connected.
- Check `/api/health` and verify its `database` field reports `mongodb` when Atlas is configured.

Render free services may sleep when idle and take time to wake on the first request. This can make the first page load or API request slower.

## Environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `PORT` | Render / Express | HTTP port; Render supplies this automatically |
| `MONGO_URI` | Express | MongoDB connection string; optional for demo mode |
| `CLIENT_ORIGIN` | Express | Allowed frontend origin(s), comma-separated |
| `VITE_API_URL` | Vite build | API origin only, without `/api`; empty locally |

## API reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API and database status |
| GET | `/api/stations` | List stations; supports `?q=` and `?block=` |
| GET | `/api/stations/:id` | Get one station |
| POST | `/api/feedback` | Submit a report |

Example feedback body:

```json
{
  "stationId": "demo-1",
  "stationName": "Water Point A",
  "category": "Location correction",
  "message": "Please verify the exact floor and location."
}
```

## Report alignment

- Home/search and station details: report page 11.
- Refill map and sample markers: report page 11.
- Directory, block search, map markers, station details, feedback: report pages 8–11.
- Usability test tasks: report page 13.

## Usability test checklist (from the report)

1. Open Campus Refill.
2. Search an academic block.
3. Select a refill point and view details.
4. View the map and select a marker.
5. Use the interface on a smartphone.
6. Submit feedback.

Record actual completion, time, confusion points and accessibility observations. The report's research and testing sections are proposed methods, not completed survey results. Do not claim user-testing or WCAG results until the team has conducted and documented those checks.
