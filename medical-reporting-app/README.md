# Confidential Medical Reporting Application

> **Confidential project**: intended for local hosting and restricted internal use only.

Node.js + JavaScript web application that allows hospitals/clinics to:
- Create custom report templates (endoscopy, oral scan, echo, etc.)
- Define field types per report (text, textarea, number, date, select, checkbox)
- Enforce role-based access (`admin`, `doctor`, `staff`)
- Map doctors/staff to specific report templates
- Capture and store report submissions in MySQL

## Tech Stack
- Express.js API + static frontend
- Sequelize ORM with MySQL (`mysql2`)
- JWT authentication
- RBAC middleware

## Quick Start
1. Create MySQL DB:
   ```bash
   mysql -u root -p < sql/init.sql
   ```
2. Configure environment:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run app:
   ```bash
   npm start
   ```
5. Open in browser:
   - `http://localhost:4000`

## Default Admin
- Email: `admin@hospital.local`
- Password: `Admin@123`

## Core API Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users` (admin)
- `POST /api/templates` (admin)
- `GET /api/templates`
- `POST /api/templates/:templateId/assign` (admin)
- `POST /api/submissions`
- `GET /api/submissions`

## Notes
- On first run, Sequelize creates tables automatically.
- Report payloads are stored as JSON text (`reportDataJson`) per submission.
- Keep `.env` secret and use a strong `JWT_SECRET` in production.
