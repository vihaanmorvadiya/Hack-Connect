<h1 align="center">🤝 HackMates</h1>

<p align="center">
  Find teammates for your next hackathon. Browse hackathons, form a team, apply to join one, and let team leaders accept the right people.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
</p>

---

## ✨ Features

- **Hackathons:** list hackathons, each with its own minimum and maximum team size
- **Teams:** create a team for a hackathon; the creator is added as leader in the same transaction
- **Applications:** apply to join a team with a short message and track the status of everything you've applied to
- **Leader dashboard:** team leaders review applicants and accept or reject them

## 🔒 How acceptance stays consistent

Accepting an applicant touches several tables at once, so it runs as a single PostgreSQL transaction:

1. The application and the team rows are locked with `SELECT … FOR UPDATE`, so two requests at the same moment can't both take the last spot.
2. It checks that the caller is the team's leader, that the applicant isn't already on a team for that hackathon, and that the team has room.
3. The applicant is added to the team, and **their other pending applications for the same hackathon are rejected automatically**.
4. Any failed check rolls the whole thing back.

The schema backs this up: a `UNIQUE (user_id, hack_id)` constraint means a user can only ever be on one team per hackathon, and every query is parameterized.

## 🗂️ Project structure

```text
HackMates/
├── client/     React + Vite frontend (pages, services that call the API)
├── server/     Express API (routes → controllers → pg pool)
└── database/   schema.sql
```

## 🔌 API

| Method | Endpoint | What it does |
| --- | --- | --- |
| `GET` / `POST` | `/api/users` | List users / create a user |
| `GET` | `/api/users/:id` | Get one user |
| `GET` / `POST` | `/api/hackathons` | List hackathons / create one |
| `GET` / `POST` | `/api/teams` | List teams / create a team |
| `GET` | `/api/teams/:id` | Get one team |
| `GET` | `/api/teams/:id/applications` | Applications for a team |
| `POST` | `/api/applications` | Apply to a team |
| `PATCH` | `/api/applications/:id/accept` | Accept an application (leader only) |
| `PATCH` | `/api/applications/:id/reject` | Reject an application |
| `GET` | `/api/applications/user/:userId` | A user's own applications |

## 🚀 Running it locally

You need Node.js and PostgreSQL 18 (the schema uses `uuidv7()`).

1. Create a database called `hack-connect` and load the schema:
   ```bash
   createdb hack-connect
   psql -d hack-connect -f database/schema.sql
   ```
2. Start the API (runs on port 3000). Put your Postgres password in `server/.env`:
   ```bash
   cd server
   echo "DB_PASSWORD=your-postgres-password" > .env
   npm install
   node index.js
   ```
3. Start the frontend in a second terminal (runs on port 5173):
   ```bash
   cd client
   npm install
   npm run dev
   ```

## 🛣️ Roadmap

- [ ] Sign-up and login, so actions use the logged-in user instead of a typed user ID
- [ ] Search and filter teams by hackathon and skills
- [ ] Responsive UI polish
- [ ] Deployment
