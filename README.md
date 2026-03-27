# NSB Engineering HR Web System

Chat-based applicant tracking and HR management system for NSB Engineering Design and Fabrication.

## Stack
- **Backend:** Node.js / Express
- **Database:** Microsoft SQL Server (mssql)
- **Frontend:** Vanilla JS, HTML, CSS

## Features
- Chat-based job application (AQR form via bot)
- HR dashboard — applicants, positions, interviews, schedule, reports
- Bot-driven initial interview flow
- Resume upload (PDF)
- Email notifications

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your values:
   ```
   DB_SERVER=localhost
   DB_NAME=NSB_HR
   DB_USER=hr
   DB_PASSWORD=yourpassword
   DB_PORT=1433
   SESSION_SECRET=yoursecret
   PORT=3002
   ```

3. Set up the database:
   ```bash
   # Run schema
   sqlcmd -S localhost -U sa -P 'yourpassword' -C -Q "CREATE DATABASE NSB_HR"
   sqlcmd -S localhost -U sa -P 'yourpassword' -C -i db/schema.sql
   sqlcmd -S localhost -U sa -P 'yourpassword' -C -i db/create-hr-login.sql
   sqlcmd -S localhost -U sa -P 'yourpassword' -C -i db/seed.sql

   # Create admin user
   node db/create-admin.js
   ```

4. Start the server:
   ```bash
   node server.js
   ```

5. Open [http://localhost:3002](http://localhost:3002)

## HR Portal
[http://localhost:3002/hr/login.html](http://localhost:3002/hr/login.html)  
Default login: `admin` / `Admin@2026!`
