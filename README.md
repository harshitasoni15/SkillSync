# SkillSync – Job & Internship Application Tracker

SkillSync is a full-stack MERN application for organizing job and internship applications. It combines application CRUD, a persistent Kanban pipeline, dashboard metrics, calendar events, analytics, filtering, and profile preferences in a polished responsive interface.

## Problem statement

Job seekers commonly track opportunities across spreadsheets and notes, making status, dates, priorities, and follow-ups difficult to manage. SkillSync centralizes the process and persists every application in MongoDB.

## Key features

- Create, view, edit, and delete applications
- Search and filter by status, priority, and job type
- Sort applications by date or company
- Drag application cards between Kanban stages
- Dynamic dashboard statistics and charts
- Interview and follow-up calendar
- Status, job type, priority, and conversion analytics
- Loading, empty, validation, success, and error states
- Responsive desktop and mobile navigation
- Local profile and theme preference settings

## Technology stack

- React 19, Vite, React Router
- Axios and Lucide React
- Recharts
- Native HTML5 drag-and-drop for Kanban cards
- Node.js and Express
- MongoDB and Mongoose
- Express Validator
- Jest and Supertest

## MERN architecture

```text
React client -> Axios API service -> Express routes/controllers -> Mongoose models -> MongoDB
```

The API remains independent from the interface and exposes consistent JSON responses.

## Folder structure

```text
SkillSync/
  client/
    src/
      services/api.js
      App.jsx
      main.jsx
      index.css
  server/
    src/
      config/db.js
      controllers/
      middleware/
      models/
      routes/
      app.js
      server.js
    .env.example
  README.md
  package.json
```

## Database schema

The `Application` model stores:

- `companyName`, `jobRole`, `status`, `applicationDate`
- `companyWebsite`, `jobDescription`, `jobUrl`
- `jobType`, `location`, `workMode`, `salary`, `priority`
- `interviewDate`, `followUpDate`, `notes`
- Mongoose `createdAt` and `updatedAt`

Indexes support company/role text retrieval and status/priority/date queries.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server and database health |
| GET | `/api/applications` | Search/filter/sort/paginate applications |
| GET | `/api/applications/:id` | Fetch one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| PATCH | `/api/applications/:id/status` | Change application status |
| DELETE | `/api/applications/:id` | Delete an application |
| GET | `/api/dashboard/stats` | Dynamic statistics |
| GET | `/api/dashboard/recent` | Five most recent applications |
| GET | `/api/dashboard/activity` | Recent submission activity |
| GET | `/api/analytics` | Aggregated analytics |
| GET | `/api/events` | Interview and follow-up events |

## Environment variables

Create `server/.env` using `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/skillsync
CLIENT_URL=http://localhost:5173
```

For a hosted MongoDB deployment, replace `MONGODB_URI` with the deployment connection string.

Optional frontend environment file:

```env
VITE_API_URL=http://localhost:5000/api
```

Copy `client/.env.example` to `client/.env` when a different API URL is required.

## Installation and execution

Prerequisites: Node.js 18+, npm, and MongoDB.

```powershell
npm.cmd run install:all
npm.cmd run server:dev
npm.cmd run client
```

Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

Production frontend build:

```powershell
npm.cmd run build
```

## Testing

Run the backend Jest/Supertest suite:

```powershell
npm.cmd test
```

Additional manual workflows should be verified in the browser and with Postman:

1. Create, edit, open, and delete applications.
2. Search and apply status, priority, and job-type filters.
3. Drag cards and refresh the Kanban page.
4. Verify dashboard, analytics, and calendar values against MongoDB records.
5. Submit invalid required fields and invalid ObjectIds.

## Conversion metrics

- Interview conversion rate = applications currently in Interview divided by all applications.
- Offer conversion rate = applications currently in Offered divided by all applications.
- A zero denominator returns `0%` in both the API and UI; this avoids misleading percentages.

## Screenshots

Add screenshots of the dashboard, application table, Kanban board, calendar, analytics, and settings pages after running the application.

## Known limitations

- - Profile preferences are stored locally in the browser and are not synchronized to MongoDB.
- The app does not send real email or push notifications.
- The Kanban board uses native drag-and-drop.
- MongoDB must be running or a valid hosted connection string must be configured.
- Authentication is not included in this technical-assessment implementation.

## Future improvements

- Add account authentication and user-specific application data
- Send follow-up reminder notifications
- Add file attachments and resume links
- Introduce saved views and advanced search
- Add server-side pagination controls
- Add a larger automated test suite with an ephemeral MongoDB instance

## AI-Assisted Development – Code0

Code0 was used while implementing this project. Activities completed in this workspace include:

1. **Task:** Inspect the workspace and scaffold the MERN structure.  
   **Prompt/instruction:** Build a complete SkillSync MERN application from the supplied technical specification.  
   **Assistance:** Code0 initialized separate React and Express projects and created the backend/frontend architecture.  
   **Independent verification:** Verified Node/npm availability, repository state, module startup, and the Vite production build.

2. **Task:** Implement the REST API and MongoDB model.  
   **Prompt/instruction:** Use Mongoose, Express Validator, centralized error handling, and dynamic dashboard/analytics routes.  
   **Assistance:** Code0 created the application schema, CRUD controllers, event aggregation, analytics aggregation, and health endpoint.  
   **Independent verification:** Loaded backend modules and ran Supertest validation/health tests.

3. **Task:** Build the responsive SaaS interface.  
   **Prompt/instruction:** Replace the Vite starter with a modern SkillSync dashboard and all specified routes.  
   **Assistance:** Code0 generated the layout, application modal/table, Kanban board, calendar, analytics charts, and settings UI.  
   **Independent verification:** Corrected a CSS syntax issue found by the build and ran `npm run build` successfully.
