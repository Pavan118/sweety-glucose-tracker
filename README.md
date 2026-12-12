# Sweety – Blood Glucose Tracker ❤️

Sweety is a full-stack web application that I built to help users record and keep track of their daily blood glucose readings.

Users can create an account, log in, add their glucose readings, update or delete them, and view reports for today, the current month, and the previous month.

I developed this project using React, Node.js, Express, and PostgreSQL.

## Features

### User Authentication
- Users can create an account and log in.
- Passwords are securely hashed using bcrypt.
- JWT is used for authentication.
- Protected routes prevent unauthenticated users from accessing the dashboard.
- Each user can access only their own readings.

### Manage Glucose Readings
- Add new glucose readings.
- View recorded readings.
- Update existing readings.
- Delete readings.
- Record readings for four different time slots:
  - Morning
  - After breakfast
  - After lunch
  - After dinner

### Input Validation
I added validation to make sure users enter valid readings.

- Glucose values must be between 40 and 600 mg/dL.
- Only whole numbers are accepted.
- A maximum of four readings can be added per day.
- The same time slot cannot be added twice for the same date.
- Users cannot select future dates.

### Reports
The dashboard provides three types of reports:

- Daily report
- Month-to-date report
- Previous-month report

Each report displays the highest reading, lowest reading, average reading, and total number of readings.

## Technologies I Used

| Technology | Why I used it |
|---|---|
| React.js | To build the user interface |
| Vite | Frontend development setup |
| Node.js | Backend runtime |
| Express.js | To create REST APIs |
| PostgreSQL | To store user and glucose reading data |
| JWT | To handle user authentication |
| bcrypt | To hash passwords |
| Axios | To connect frontend and backend |
| CSS | To style the application |

## Project Structure

```text
sweety-glucose-tracker/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── schema.sql
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   ├── tests/
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these steps to run the project on your local machine.

### Requirements

Make sure you have installed:
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd sweety-glucose-tracker
```

### 2. Set Up the Database

Open PostgreSQL and create a database:

```sql
CREATE DATABASE sweety_db;
```

Run the database schema:

```bash
psql -U postgres -d sweety_db -f config/schema.sql
```

### 3. Set Up the Backend

Navigate to the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and add your PostgreSQL credentials:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sweety_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secret_key
```

Run the database seed script to insert demo data:

```bash
npm run seed
```

Start the backend server:

```bash
npm start
```

The backend will run at `http://localhost:5000`.

### 4. Set Up the Frontend

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in your terminal (usually `http://localhost:5173`).

### 5. Demo Account

Use these credentials to log in:

- **Email:** demo@sweety.com
- **Password:** Demo@123

The demo account and sample readings are created when you run `npm run seed` in the backend folder.

### Security Note

- Never upload your `.env` file to GitHub.
- Use `.env.example` as a reference for the required environment variables.
- Passwords are stored as bcrypt hashes.

### What I Learned

While building this project, I gained practical experience with:

- Building REST APIs using Node.js and Express.
- Connecting a React frontend to a backend using Axios.
- Designing and working with PostgreSQL tables.
- Implementing JWT authentication and password hashing.
- Performing CRUD operations.
- Implementing data validation and report calculations.

### Author

**Pavan Sai**

Built as a Junior Full Stack Developer assignment.

## Notes

### Assumptions
- Each user can record a maximum of four glucose readings per day.
- Each time slot can have only one reading per day.
- Glucose readings must be between 40 and 600 mg/dL.
- Users can view and manage only their own readings.
- Future dates are not allowed.

### Future Improvements
If I had more time, I would like to:
- Add automated backend tests for authentication and reading APIs.
- Improve the dashboard with glucose trend charts.
- Add pagination and filtering for reading history.
- Improve the application's mobile responsiveness.
- Add more detailed error handling and validation.