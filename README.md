# CPSC 304 Project (Group 79)

Collaboration and workflow management system for small content-creation teams.  
The database tracks projects, content items, tasks, revisions, comments, assets, and publishing records.

## Repository Structure

```text
backend/      Express + Oracle backend
frontend/     Static frontend files
sql/          Database initialization scripts
deliverables/ Milestone submissions
scripts/      Remote/local helper scripts (mac + win)
```

## Tech Stack

- Node.js + Express
- Oracle Database (`oracledb` driver)
- HTML/CSS/JavaScript frontend

## Environment Setup

Create `.env` at project root:

```env
ORACLE_USER=ora_YOUR-CWL-USERNAME
ORACLE_PASS=aYOUR-STUDENT-NUMBER
PORT=65535
ORACLE_HOST=dbhost.students.cs.ubc.ca
ORACLE_PORT=1522
ORACLE_DBNAME=stu
```

## Database Initialization

Use the project SQL initialization file:

- `sql/init_schema_seed.sql`

This script drops/recreates schema objects and seeds demo data.

## Run the App

From project root:

```bash
npm install
npm start
```

Equivalent direct command:

```bash
node backend/server.js
```

For UBC remote deployment/tunneling, use:

- `./remote-start.sh`
- `./scripts/mac/db-tunnel.sh` and `./scripts/mac/server-tunnel.sh`
- Windows equivalents under `scripts/win/`