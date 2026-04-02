# Query Inventory and Completion Matrix

This matrix tracks end-to-end completion for the 10 required SQL/API categories across:
- backend route
- frontend control/flow
- smoke-script command in `scripts/smoke_required_queries.sh`

## Required Query Matrix

| # | Category | Backend Route | Frontend Surface | Smoke Script Check |
|---|---|---|---|---|
| 1 | Insert | `POST /api/tasks` | **Task Operations** -> Create Task form | `Q1 Insert task (POST /api/tasks)` |
| 2 | Update | `PATCH /api/tasks/:taskId` | **Task Operations** -> Patch Task form | `Q2 Update task (PATCH /api/tasks/:taskId)` |
| 3 | Delete (Cascade) | `DELETE /api/projects/:projectId` | **Project Browser** -> Delete Project action | `Q3 Delete project cascade (DELETE /api/projects/:projectId)` |
| 4 | Selection | `GET /api/tasks` | **Task Operations** -> Task Query -> Run Selection | `Q4 Selection query (GET /api/tasks)` |
| 5 | Projection | `POST /api/query/content-projection` | **Content List** -> Projection controls | `Q5 Projection query (POST /api/query/content-projection)` |
| 6 | Join | `GET /api/tasks/joined` | **Task Operations** -> Task Query -> Run Joined View | `Q6 Join query (GET /api/tasks/joined)` |
| 7 | Aggregation (GROUP BY) | `GET /api/reports/tasks-per-creator` | **Reports** -> Tasks Per Creator | `Q7 GROUP BY report (GET /api/reports/tasks-per-creator)` |
| 8 | Aggregation (GROUP BY + HAVING) | `GET /api/reports/creators-with-min-tasks?minCount=` | **Reports** -> Creators With Minimum Tasks | `Q8 HAVING report (GET /api/reports/creators-with-min-tasks)` |
| 9 | Nested Aggregation | `GET /api/reports/projects/most-content` | **Reports** -> Most Content Project Report | `Q9 Nested aggregation (GET /api/reports/projects/most-content)` |
| 10 | Division | `GET /api/reports/projects/:projectId/full-role-coverage` | **Reports** -> Full Role Coverage Report | `Q10 Division (GET /api/reports/projects/:projectId/full-role-coverage)` |

## Additional Core CRUD Endpoints (Minimal Completeness)

- `POST /api/projects`
- `POST /api/content`
- `DELETE /api/content/:contentId`
- `DELETE /api/tasks/:taskId`

These are exposed in the UI to support minimal, reliability-first create/delete flows for `Project`, `Content`, and `Task`.

## API Response Envelope

Touched API routes use a consistent envelope:

```json
{ "success": true|false, "data": ..., "error": "...", "message": "..." }
```

`error` and `message` are included when applicable.
