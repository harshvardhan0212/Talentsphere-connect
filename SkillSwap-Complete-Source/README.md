# SkillSwap

SkillSwap is a MERN foundation for a student skill-exchange platform. This
version contains user authentication and profile management only.

## Project structure

```text
skillswap/
|-- backend/
|   |-- src/
|   |   |-- config/database.js
|   |   |-- controllers/authController.js
|   |   |-- middleware/authMiddleware.js
|   |   |-- middleware/errorMiddleware.js
|   |   |-- models/User.js
|   |   |-- routes/authRoutes.js
|   |   |-- utils/ApiError.js
|   |   |-- utils/asyncHandler.js
|   |   |-- utils/generateToken.js
|   |   `-- app.js
|   |-- .env.example
|   |-- package.json
|   `-- server.js
`-- frontend/
    |-- src/
    |   |-- api/axios.js
    |   |-- components/
    |   |-- context/AuthContext.jsx
    |   |-- pages/
    |   |-- App.jsx
    |   |-- index.css
    |   `-- main.jsx
    |-- .env.example
    |-- package.json
    |-- tailwind.config.js
    `-- vite.config.js
```

## Local setup

From the project root:

```powershell
npm.cmd install
npm.cmd run install:all
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

On shells that do not block PowerShell scripts, `npm` can be used instead of
`npm.cmd`.

## Environment configuration

Set the following values in `backend/.env`:

```dotenv
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/skillswap?retryWrites=true&w=majority
JWT_SECRET=use_a_random_secret_with_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Set the following value in `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Generate a strong JWT secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## MongoDB Atlas

1. Create or open a project at `https://cloud.mongodb.com`.
2. Create a free M0 database deployment.
3. Open **Database Access**, create a password user, and grant it
   **Read and write to any database** access.
4. Open **Network Access** and add your current IP address. Use
   `0.0.0.0/0` only for temporary development because it allows connections
   from every IP.
5. Open the deployment's **Connect** dialog, choose **Drivers**, select
   Node.js, and copy the connection string.
6. Replace the username, password, and cluster host in `MONGODB_URI`. Keep
   `/skillswap` before the query string so Atlas uses that database.
7. Percent-encode special characters in the database password.

## Run commands

Start both applications from the root:

```powershell
npm.cmd run dev
```

Or use two terminals:

```powershell
cd backend
npm.cmd run dev
```

```powershell
cd frontend
npm.cmd run dev
```

The API runs at `http://localhost:5000`, and Vite runs at
`http://localhost:5173`.

Production verification:

```powershell
npm.cmd run build
npm.cmd run lint
```

## API endpoints

| Method | Endpoint | Authentication |
| --- | --- | --- |
| `GET` | `/api/health` | Public |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Bearer token |
| `PUT` | `/api/auth/profile` | Bearer token |

## Postman testing

Create a Postman environment with:

```text
baseUrl = http://localhost:5000/api
token =
```

### 1. Health check

Send `GET {{baseUrl}}/health`. Expect status `200`.

### 2. Register

Send `POST {{baseUrl}}/auth/register` with **Body > raw > JSON**:

```json
{
  "fullName": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "StrongPass123",
  "college": "National Institute of Technology",
  "branch": "Computer Science",
  "year": 3
}
```

Expect status `201`. Copy the returned `token` into the Postman `token`
environment variable.

### 3. Login

Send `POST {{baseUrl}}/auth/login`:

```json
{
  "email": "aarav@example.com",
  "password": "StrongPass123"
}
```

Expect status `200` and a fresh token.

### 4. Current user

Send `GET {{baseUrl}}/auth/me`. In **Authorization**, choose **Bearer Token**
and enter `{{token}}`. Expect status `200` and the current user without a
password field.

### 5. Update profile

Send `PUT {{baseUrl}}/auth/profile` with the same bearer token:

```json
{
  "fullName": "Aarav Sharma",
  "college": "National Institute of Technology",
  "branch": "Computer Science",
  "year": 3,
  "bio": "I enjoy teaching React and learning visual design.",
  "profilePic": "https://images.example.com/aarav.jpg",
  "skillsOffered": ["React", "JavaScript", "Public Speaking"],
  "skillsWanted": ["Figma", "Photography"],
  "location": "Jaipur"
}
```

Expect status `200` and the updated user.

### 6. Error checks

- Register the same email again and expect `409`.
- Log in with a wrong password and expect `401`.
- Call `/auth/me` without a token and expect `401`.
- Submit a password shorter than eight characters and expect `400`.
