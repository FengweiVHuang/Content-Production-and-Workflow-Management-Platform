# CPSC 304 Project (Group 79)

Collaboration and workflow management system for small content-creation teams.  
The database tracks projects, content items, tasks, revisions, comments, assets, and publishing records.

## Repository Structure

```text
backend/      Express + Oracle backend
frontend/     Frontend files
sql/          Database scripts
deliverables/ Milestone submissions
scripts/      Remote/local helper scripts (mac + win)
```

## Tech Stack

- Node.js + Express
- Oracle Database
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

Run the required-query smoke check (server must already be running):

```bash
npm run smoke:required
```

Equivalent direct command:

```bash
node backend/server.js
```

For UBC remote deployment/tunneling, use:

- `./remote-start.sh`
- `./scripts/mac/db-tunnel.sh` and `./scripts/mac/server-tunnel.sh`
- Windows equivalents under `scripts/win/`

## Current Scope (Minimal Reliability-First)

- End-to-end support for all 10 required query categories: insert, update, delete (cascade), selection, projection, join, group-by, having, nested aggregation, and division.
- Additional minimal core create/delete support for `Project`, `Content`, and `Task`.
- Stable API envelope: `{ success, data, error?, message? }`.
- Legacy `DEMOTABLE` utilities are still present under the **Legacy** section and are kept temporarily for migration compatibility.
