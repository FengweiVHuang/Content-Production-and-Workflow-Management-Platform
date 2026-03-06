# API Plan for Milestone 3

## Purpose
This document summarizes the API surface we plan to implement for the content-creation workflow management system.

The goal is to define APIs that support the Milestone 4 and 5 SQL requirements while leaving room for small implementation changes during development.

## Current Backend Starting Point
The current Express backend already provides:
- `GET /check-db-connection`

The current demo routes to be phased out are:
- `GET /demotable`
- `POST /initiate-demotable`
- `POST /insert-demotable`
- `POST /update-name-demotable`
- `GET /count-demotable`

## API Design Principles
- Keep the existing backend structure:
  - `backend/server.js`
  - `backend/controllers/appController.js`
  - `backend/services/appService.js`
- Use bind variables for all runtime values in SQL.
- Return a stable JSON format such as `{ success, data, error }`.
- Commit only on mutating operations.
- Translate Oracle errors into readable frontend-facing messages.
- Keep projection column choices restricted to validated allowlists.

## Planned API Groups

### 1. Core Read APIs
These support normal browsing of the database and provide the base UI state.

- `GET /api/projects`
  - List projects with key metadata.
- `GET /api/projects/:projectId/content`
  - List content items for one project.
- `GET /api/content/:contentId`
  - Show details for a content item.
- `GET /api/tasks`
  - Filter tasks by runtime conditions such as creator, status, priority, content, and due date.
- `GET /api/tasks/joined`
  - Show task workflow information joined with content, project, creator, and status data.
- `GET /api/content/:contentId/revisions`
  - Show revision history for one content item.
- `GET /api/content/:contentId/comments`
  - Show comments and severity information for one content item.
- `GET /api/assets`
  - Browse assets and extension-type details.
- `GET /api/content/:contentId/publish-records`
  - Browse publishing history for one content item.

### 2. Required Mutation APIs
These support the non-hardcoded milestone queries.

- `POST /api/tasks`
  - Planned insert query.
  - Creates a task using runtime values for `task_id`, `content_id`, `creator_id`, `task_name`, `priority`, `due_date`, and `task_status`.
- `PATCH /api/tasks/:taskId`
  - Planned update query.
  - Supports partial updates for task assignment and workflow-related fields.
- `DELETE /api/projects/:projectId`
  - Planned delete query.
  - Preferred cascade-delete demonstration endpoint.

Possible backup or extension endpoints:
- `POST /api/comments`
- `POST /api/publish-records`
- `DELETE /api/content/:contentId`

### 3. Projection API
Projection needs a dedicated endpoint because users choose both the attributes and their output order.

- `POST /api/query/content-projection`
  - Request body includes an ordered `columns` array and optional filters.
  - The backend will validate the requested columns against an allowlist before building the SQL query.

### 4. Report and Advanced Query APIs
These support the hardcoded milestone queries while still running on live data.

- `GET /api/reports/tasks-per-creator`
  - GROUP BY
- `GET /api/reports/content-per-project`
  - GROUP BY
- `GET /api/reports/creators-with-min-tasks?minCount=`
  - GROUP BY with HAVING
- `GET /api/reports/projects-with-min-content?minCount=`
  - GROUP BY with HAVING
- `GET /api/reports/creators-above-average-task-count`
  - Nested aggregation
- `GET /api/reports/projects-above-average-content-count`
  - Nested aggregation
- `GET /api/reports/creators-with-all-project-roles?projectId=`
  - Division

## Planned Query-to-Endpoint Mapping

| Milestone Query Category | Planned Endpoint |
| --- | --- |
| Insert | `POST /api/tasks` |
| Update | `PATCH /api/tasks/:taskId` |
| Delete | `DELETE /api/projects/:projectId` |
| Selection | `GET /api/tasks` |
| Projection | `POST /api/query/content-projection` |
| Join | `GET /api/tasks/joined` |
| Aggregation with GROUP BY | `GET /api/reports/tasks-per-creator` |
| Aggregation with HAVING | `GET /api/reports/creators-with-min-tasks` |
| Nested Aggregation | `GET /api/reports/creators-above-average-task-count` |
| Division | `GET /api/reports/creators-with-all-project-roles` |

## Implementation Sequence
We will implement the API in phases so that early progress remains useful even if small route or UI details change later.

1. Add project-domain read endpoints for projects, content, tasks, revisions, comments, assets, and publish records.
2. Add required mutation endpoints for insert, update, and delete.
3. Add projection support with validated selectable columns.
4. Add report endpoints for GROUP BY, HAVING, nested aggregation, and division.
5. Remove the remaining `DEMOTABLE` dependencies once the frontend is fully migrated.

## Expected Validation Work
- Validate numeric IDs and required fields before SQL execution.
- Ensure referenced values exist when needed, especially for `content_id`, `creator_id`, `project_id`, and `task_status`.
- Return readable messages for FK, UNIQUE, and CHECK constraint failures.
- Ensure selection, projection, and join behavior are executed in SQL rather than simulated in the frontend.

## Flexibility Notes
This API plan is concrete enough to guide implementation, but some small details may still change during development:
- Some read endpoints may be merged or split if UI needs become clearer
- The exact delete endpoint may use `Project` or `Content`, depending on the best cascade-demo path
- One or two report endpoints may be renamed as long as they still preserve the milestone query mapping

These changes would not alter the overall design direction or milestone coverage.
