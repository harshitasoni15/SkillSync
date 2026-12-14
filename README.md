# SkillSync – Job & Internship Application Tracker

SkillSync is a full-stack MERN application designed to help students and job seekers organize and track their job and internship applications in one place.

Instead of managing applications through spreadsheets or scattered notes, SkillSync provides a centralized dashboard to monitor application progress, manage important dates, track interviews, and analyze application activity.

## Features

- **Application Management:** Add, view, edit, and delete job and internship applications.
- **Application Tracking:** Track applications through Applied, Assessment, Interview, Offered, Rejected, and Withdrawn statuses.
- **Dashboard:** View application statistics and recent application activity.
- **Kanban Board:** Visualize application progress and move applications between stages using drag and drop.
- **Search and Filters:** Find applications using search, status, priority, and job-type filters.
- **Calendar:** Keep track of upcoming interviews and follow-up dates.
- **Analytics:** View application statistics based on status, job type, priority, and application activity.
- **Priority Management:** Organize opportunities by Low, Medium, and High priority.
- **Responsive Interface:** Access the application through a responsive user interface.
- **Profile Preferences:** Manage local profile and theme preferences.

## Tech Stack

### Frontend
- React 19
- Vite
- React Router
- Axios
- Recharts
- Lucide React
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Express Validator

### Testing and Development
- Jest
- Supertest
- Postman
- Git and GitHub

## Application Architecture

SkillSync follows a client-server architecture.

```text
        React Frontend
              |
            Axios
              |
        Express REST API
              |
       Routes & Controllers
              |
       Mongoose Data Models
              |
           MongoDB
```

The frontend communicates with the backend through REST API endpoints. The backend handles application logic, validates incoming data, and interacts with MongoDB through Mongoose.

## Project Structure

```text
SkillSync/
│
├── client/
│   ├── src/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── package.json
└── README.md
```

## Database Model

The application uses MongoDB to store job and internship application details.

The Application model includes:

| Field | Description |
|---|---|
| companyName | Name of the company |
| jobRole | Position applied for |
| status | Current application status |
| applicationDate | Date of application |
| companyWebsite | Company website |
| jobDescription | Job description |
| jobUrl | Job posting link |
| jobType | Internship, Full-time, Part-time, or Contract |
| location | Job location |
| workMode | Remote, Hybrid, or On-site |
| salary | Salary or stipend details |
| priority | Low, Medium, or High |
| interviewDate | Scheduled interview date |
| followUpDate | Follow-up date |
| notes | Additional application notes |

The model also uses Mongoose timestamps to maintain creation and update dates.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server and database health |
| GET | `/api/applications` | Retrieve applications |
| GET | `/api/applications/:id` | Retrieve a specific application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| PATCH | `/api/applications/:id/status` | Update application status |
| DELETE | `/api/applications/:id` | Delete an application |
| GET | `/api/dashboard/stats` | Retrieve dashboard statistics |
| GET | `/api/dashboard/recent` | Retrieve recent applications |
| GET | `/api/dashboard/activity` | Retrieve application activity |
| GET | `/api/analytics` | Retrieve application analytics |
| GET | `/api/events` | Retrieve interview and follow-up events |

## Getting Started

Follow these steps to run SkillSync locally.

### Prerequisites

Make sure you have installed:

- Node.js (20.19+ or 22.12+)
- npm
- MongoDB (local installation or MongoDB Atlas account)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/harshitasoni15/SkillSync.git
```

Navigate to the project directory:

```bash
cd SkillSync
```

### 2. Install Dependencies

Install the backend and frontend dependencies:

```bash
npm.cmd run install:all
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/skillsync
CLIENT_URL=http://localhost:5173
```

If you are using MongoDB Atlas, replace the MongoDB URI with your connection string.

Optionally, create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start the Backend

Open a terminal in the project root and run:

```bash
npm.cmd run server:dev
```

The backend will run at:

`http://localhost:5000`

### 5. Start the Frontend

Open a second terminal in the project root and run:

```bash
npm.cmd run client
```

The frontend will run at:

`http://localhost:5173`

Open the frontend URL in your browser to access SkillSync.

## Testing

Run the backend automated tests:

```bash
npm.cmd test
```

Build the frontend for production:

```bash
npm.cmd run build
```

The application should also be manually tested for:

- Creating, editing, and deleting applications.
- Searching and filtering applications.
- Changing application statuses.
- Moving cards across Kanban stages.
- Checking dashboard statistics and analytics.
- Viewing interview and follow-up events.
- Validating form inputs and handling API errors.

Record the actual test results after running these checks.

## Current Limitations

- Authentication and user-specific accounts are not implemented.
- Profile preferences are stored locally in the browser.
- Email and push notifications are not implemented.
- MongoDB must be accessible for application data to persist.
- The application is currently intended as a local technical-assessment project.

## Future Enhancements

- User authentication and authorization.
- Email and push notifications for interviews and follow-ups.
- Resume and document attachments.
- Advanced search and saved filters.
- Expanded automated testing.
- Deployment to cloud hosting platforms.

## AI-Assisted Development

AI development tools were used as part of the project development process.

Document the actual activities completed with Code0, including:

- The task or feature worked on.
- The prompt or instruction provided.
- How the AI tool assisted with implementation.
- Changes made after reviewing the generated code.
- How the implementation was independently tested.

Only include activities and test results that you personally completed and verified.

## Author

**Harshita Soni**

GitHub: [harshitasoni15](https://github.com/harshitasoni15)

**Project Repository:** [SkillSync](https://github.com/harshitasoni15/SkillSync)
