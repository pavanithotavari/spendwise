# SpendWise — Personal Finance Tracker

SpendWise is a personal finance app with a React frontend and an Express/MongoDB API. It includes account creation and login, a personal dashboard, transaction management, budgets, six-month analytics, and profile management.

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- MongoDB 6 or newer (local installation or MongoDB Atlas)
- A modern browser

## Project structure

```text
SpendWise/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
├── backend/
│   ├── middleware/
│   │   └── requireAuth.js
│   ├── models/
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── transactions.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── README.md
└── .gitignore
```

The original standalone HTML/CSS/JavaScript prototype is still kept at the project root. The React application lives in `frontend/`.

## Install

Open two terminals from the project root:

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

## Configure the backend

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGODB_URI` to your MongoDB connection string.
3. Replace `JWT_SECRET` with a long, unique random secret.
4. Set `FRONTEND_URL` to the frontend origin (default `http://localhost:5173`).

## Run locally

Start MongoDB, then start the API in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the frontend terminal, normally `http://localhost:5173`. The API health endpoint is `http://localhost:5000/api/health`.

To build the production frontend:

```bash
cd frontend
npm run build
```

## Main features

- Create an account and sign in with an API-issued token
- Passwords hashed on the server with bcrypt
- Dashboard totals, recent transactions, and monthly budget status
- Add, search, and delete income and expense transactions
- Six-month income/expense trends and category analytics
- Edit profile information, currency, savings goal, and monthly budget
- Store account and transaction data in MongoDB, scoped to the authenticated user
- Responsive lavender-and-cream interface with reduced-motion support

## API overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | API health status |
| `POST` | `/api/auth/signup` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` | Get the signed-in account |
| `PATCH` | `/api/auth/profile` | Update profile or monthly budget |
| `GET` | `/api/transactions` | List the signed-in user's transactions |
| `POST` | `/api/transactions` | Create a transaction |
| `DELETE` | `/api/transactions/:id` | Delete one of the signed-in user's transactions |

Authenticated routes require `Authorization: Bearer <token>`. Transaction ownership is checked by the API; a user cannot access another account's records by supplying a different transaction ID.

## Configuration and security notes

- `backend/.env` is ignored by Git; never commit database credentials or `JWT_SECRET`.
- The frontend stores the seven-day login token in browser local storage. For a production deployment, use HTTPS, review token storage and rate limiting, configure CORS for the deployed frontend origin, and use a managed database with backups.
- This project does not include password reset, email verification, or deployment configuration.
- The default API URL is `http://localhost:5000/api`. Copy `frontend/.env.example` to `frontend/.env` to override it (for example `VITE_API_URL=https://api.example.com/api`).
