# Leave Management System (FSD-22)

Employees apply for leave; managers approve or reject it. Leave balances are validated and stored in MongoDB.

## Live links
- Frontend: https://java-fsd-leave-management-system-1.onrender.com
- Backend: https://java-fsd-leave-management-system-bwih.onrender.com/api/health

## Tech stack
React, Vite, Tailwind CSS, Axios, React Router, Node.js, Express, JWT, bcrypt, MongoDB Atlas, Mongoose.

## Roles and permissions
| Action | Employee | Manager |
|---|---|---|
| Register | Yes | No (created by seed script) |
| Apply, view own leaves and balance | Yes | No |
| View all requests and employees, approve, reject | No | Yes |

## Business rules
- Each employee starts with 20 days. Days include both dates and weekends.
- Past dates, reversed ranges and overlapping requests are refused.
- Applying for more than the balance is refused.
- The balance is checked again at approval. If it is too low, the request is automatically rejected.
- Approval and deduction happen in one transaction, only for Pending requests. Rejection never deducts.

## API endpoints
All routes except register, login and health need `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Body |
|---|---|---|---|
| GET | /api/health | Public | |
| POST | /api/auth/register | Public | name, email, password |
| POST | /api/auth/login | Public | email, password |
| GET | /api/auth/me | Any user | |
| POST | /api/leaves/apply | Employee | startDate, endDate (YYYY-MM-DD), reason |
| GET | /api/leaves/my-leaves | Employee | |
| GET | /api/leaves/balance | Employee | |
| GET | /api/leaves/all | Manager | |
| GET | /api/leaves/employees | Manager | |
| PATCH | /api/leaves/:id/approve | Manager | managerComment (optional) |
| PATCH | /api/leaves/:id/reject | Manager | managerComment (optional) |

## Database collections
- **users**: name, email (unique), password (hash), role, leaveBalance, applyVersion, createdAt, updatedAt
- **leaverequests**: employeeId (ref User), startDate, endDate, reason, totalDays, status (Pending/Approved/Rejected), managerComment, reviewedBy (ref User), reviewedAt, createdAt, updatedAt

## Run locally (Node 20+)
Use MongoDB Atlas (transactions need a replica set, which Atlas provides).

Backend:

    cd backend
    npm install
    cp .env.example .env     (then edit .env; Windows: copy)
    npm run seed:manager
    npm run dev

Frontend (second terminal):

    cd frontend
    npm install
    cp .env.example .env
    npm run dev              (open http://localhost:5173)

API tests (backend running, third terminal): `cd backend` then `npm run test:api`. This adds test data, so use a development database.

## Deployment
**Atlas:** under Network Access allow `0.0.0.0/0` so Render can connect (use a strong database password).

**Backend on Render:** New Web Service from the GitHub repo. Root directory `backend`, build `npm install`, start `npm start`. Add environment variables MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL. Run `npm run seed:manager` once from your computer with the same MONGO_URI.

**Frontend on Vercel:** Import the repo, root directory `frontend`, preset Vite. Add `VITE_API_URL=https://<your-render-app>.onrender.com/api`.

Finally set CLIENT_URL on Render to the exact Vercel URL and redeploy.
