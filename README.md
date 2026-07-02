# 🔐 Secure Login System

A production-ready full-stack authentication system built with **React + Vite**, **Node.js/Express**, and **MySQL**, implementing industry-standard security practices: bcrypt password hashing, JWT in HttpOnly cookies, rate limiting, Helmet security headers, parameterized SQL queries, optional TOTP-based 2FA, and role-based access control.

---

## 📁 Project Structure

```
Secure-Login-System/
├── client/                     # React (Vite) frontend
│   ├── src/
│   │   ├── components/         # Navbar, ProtectedRoute, PasswordStrengthMeter
│   │   ├── pages/               # Home, Login, Register, Dashboard, Profile, NotFound
│   │   ├── services/AuthService.js
│   │   ├── contexts/AuthContext.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/                     # Node.js/Express backend
│   ├── controllers/            # authController.js, userController.js
│   ├── routes/                 # authRoutes.js, userRoutes.js
│   ├── middleware/             # authMiddleware, validationMiddleware, rateLimiter, errorHandler
│   ├── config/db.js
│   ├── utils/                  # jwt.js, passwordValidator.js
│   ├── schema.sql
│   ├── .env.example
│   ├── server.js
│   └── package.json
└── README.md
```

---

## ⚙️ Installation

### 1. Clone & install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Database setup

Make sure MySQL is running, then:

```bash
mysql -u root -p < server/schema.sql
```

This creates the `secure_login_db` database with `users`, `login_history`, and `password_resets` tables.

### 3. Environment variables

**server/.env** (copy from `.env.example`):

```
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_db_password
DB_NAME=secure_login_db

JWT_SECRET=replace_with_a_long_random_64_char_hex_string
JWT_EXPIRES_IN=1d
JWT_COOKIE_EXPIRES_DAYS=1
```

> Generate a strong secret with: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

**client/.env** (copy from `.env.example`):

```
VITE_API_URL=http://localhost:5000/api
```

### 4. Run the app

```bash
# Terminal 1 - backend
cd server
npm run dev

# Terminal 2 - frontend
cd client
npm run dev
```

Visit **http://localhost:5173**.

---

## 🛡️ Security Features

| Feature | Implementation |
|---|---|
| Password hashing | `bcrypt`, salt rounds = 12 |
| Session tokens | JWT signed with server secret, stored in HttpOnly/Secure/SameSite=Strict cookie |
| SQL Injection protection | `mysql2` parameterized/prepared statements everywhere — no string concatenation |
| Brute force protection | `express-rate-limit`: 5 login attempts / 15 min per IP, plus account lockout after 5 failed attempts |
| XSS mitigation | Helmet CSP, `express-validator` `.escape()` sanitization, HttpOnly cookies (token never exposed to JS) |
| CSRF mitigation | SameSite=Strict cookies + CORS restricted to a single trusted origin with credentials |
| Secure headers | Helmet: CSP, frameguard (deny), hidePoweredBy, noSniff |
| Input validation | `express-validator` on every mutating route |
| Centralized errors | No stack traces ever returned to the client |
| RBAC | `user` / `admin` roles enforced via `restrictTo()` middleware |
| 2FA (optional) | TOTP via `speakeasy` + QR provisioning via `qrcode`, compatible with Google Authenticator |
| Audit logging | `login_history` table records IP, user agent, and result of every login attempt |

---

## 📡 API Documentation

### Auth

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login, returns HttpOnly cookie | Public (rate-limited) |
| POST | `/api/auth/logout` | Clears auth cookie | Public |
| POST | `/api/auth/2fa/setup` | Generates 2FA secret + QR code | Protected |
| POST | `/api/auth/2fa/verify` | Verifies OTP, enables 2FA | Protected |

### User

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/user/profile` | Get current user profile | Protected |
| PUT | `/api/user/profile` | Update name | Protected |
| PUT | `/api/user/change-password` | Change password | Protected |
| GET | `/api/user/login-history` | Last 20 login attempts | Protected |

**Sample Register Request**
```json
POST /api/auth/register
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Str0ng!Pass",
  "confirmPassword": "Str0ng!Pass"
}
```

**Sample Login Request**
```json
POST /api/auth/login
{
  "email": "jane@example.com",
  "password": "Str0ng!Pass"
}
```

---

## 🧪 Testing Instructions

Manually verify (or automate with Jest/Supertest):

1. **Registration** — valid data succeeds; duplicate email returns 409; weak password returns 400.
2. **Login** — correct credentials succeed and set a `token` cookie; wrong password/email returns a generic 401 (no user enumeration).
3. **Logout** — cookie is cleared; subsequent protected requests return 401.
4. **Protected routes** — `/api/user/profile` without a cookie returns 401.
5. **JWT validation** — tampered or expired token is rejected.
6. **SQL Injection** — try `' OR '1'='1` in the email field; parameterized queries prevent injection.
7. **XSS** — try `<script>alert(1)</script>` in the name field during registration; `.escape()` sanitizes it.
8. **Rate limiting** — 6 rapid failed logins from the same IP trigger a 429 response.
9. **Account lockout** — 5 failed password attempts locks the account for 15 minutes.
10. **Password validation** — passwords missing uppercase/lowercase/number/special char are rejected.

---

## 🚀 Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, React Hook Form, React Toastify
**Backend:** Node.js, Express.js
**Database:** MySQL (via `mysql2`)
**Auth:** JWT, bcrypt, optional TOTP 2FA (`speakeasy`, `qrcode`)
**Security:** Helmet, express-validator, express-rate-limit, cookie-parser, dotenv, CORS

---

## 📝 Notes / Future Extensions

- Forgot Password / Email Verification flows are scaffolded via the `password_resets` table and can be wired up with `nodemailer`.
- A full RBAC admin dashboard and security audit-log UI can be built on top of the existing `login_history` table and `restrictTo("admin")` middleware.
