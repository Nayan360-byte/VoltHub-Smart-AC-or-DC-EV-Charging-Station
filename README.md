# ⚡ VoltGrid — MongoDB + Express + React

## Project Structure
```
voltgrid-mongo/
├── server/          ← Express + MongoDB backend
│   ├── index.js
│   ├── .env.example  ← RENAME to .env and fill in your values
│   ├── models/      ← Mongoose schemas
│   └── routes/      ← API endpoints
└── client/          ← React frontend
    └── src/
```

---

## Step 1 — Get a Free MongoDB Atlas Database

1. Go to https://mongodb.com/atlas → Sign Up (free)
2. Create a free cluster (M0 Free Tier)
3. Database Access → Add user → username + password
4. Network Access → Add IP → "Allow from anywhere" (0.0.0.0/0)
5. Connect → Drivers → Copy the connection string

---

## Step 2 — Configure the backend

```bash
cd server
cp .env.example .env
```

Open `.env` and replace:
```
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/voltgrid
JWT_SECRET=any_random_long_string_here
```

---

## Step 3 — Start the backend

Open terminal in the `server/` folder:
```bash
npm install
npm run dev
```
You should see:
```
✅ MongoDB Connected
🚀 Server running on http://localhost:5000
```

---

## Step 4 — Start the frontend

Open a NEW terminal in the `client/` folder:
```bash
npm install
npm run dev
```
Open http://localhost:5173

---

## Step 5 — Register & Use

- Click Register → enter name, email, password
- Choose Admin or User role
- Admin: Add stations, monitor them, view analytics
- User: Browse stations, book slots, manage bookings

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/stations | Get all stations |
| POST | /api/stations | Add station (admin) |
| PUT | /api/stations/:id | Update station (admin) |
| GET | /api/bookings/my | My bookings |
| POST | /api/bookings | Create booking |
| PUT | /api/bookings/:id/status | Update status |
| PUT | /api/users/like/:id | Toggle like |
| POST | /api/reviews | Add review |
