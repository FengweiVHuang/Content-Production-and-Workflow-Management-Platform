# Query Inventory (Current Implementation)

This inventory reflects the implemented backend endpoints in `backend/controllers/appController.js` and `backend/services/appService.js`.

## 1. Insert
- Query type: Insert
- Endpoint: `POST /api/tasks`
- Tables: `Task`, `Content`, `Creator`, `TaskStatus`
- Behavior: Creates a task with runtime input and validates FK references plus `(content_id, task_name)` uniqueness.

## 2. Update
- Query type: Update
- Endpoint: `PATCH /api/tasks/:taskId`
- Tables: `Task`, `Creator`, `TaskStatus`
- Behavior: Partially updates task fields (`creator_id`, `task_name`, `priority`, `due_date`, `task_status`) with validation.

## 3. Delete (Cascade)
- Query type: Delete
- Endpoint: `DELETE /api/projects/:projectId`
- Tables: `Project` with cascade impacts to dependent relations (`Content`, `Task`, `Revision`, `ContentComment`, `PublishRecord`, `ProjectRole`, `ProjectMembership`, ...)
- Behavior: Deletes a selected project and relies on FK cascade semantics.

## 4. Selection
- Query type: Selection
- Endpoint: `GET /api/tasks`
- Tables: `Task`, `TaskStatus`
- Runtime filters: `contentId`, `creatorId`, `taskStatus`, `priority`, `dueBefore`, `logic=and|or`
- Behavior: Returns filtered task rows using SQL predicates and configurable AND/OR clause composition.

## 5. Projection
- Query type: Projection
- Endpoint: `POST /api/query/content-projection`
- Tables: `Content`
- Behavior: Projects user-selected allowlisted columns in user-selected order for a given project.

## 6. Join
- Query type: Join
- Endpoint: `GET /api/tasks/joined`
- Tables: `Task`, `Content`, `Project`, `Creator`, `TaskStatus`
- Runtime filters: `contentId`, `creatorId`, `taskStatus`, `priority`, `dueBefore`, `logic=and|or`
- Behavior: Returns workflow-enriched task rows with project/content/creator context and `status_rank`.

## 7. Aggregation (GROUP BY)
- Query type: Aggregation with GROUP BY
- Endpoint: `GET /api/reports/tasks-per-creator`
- Tables: `Creator`, `Task`
- Behavior: Counts tasks per creator.

## 8. Aggregation (GROUP BY + HAVING)
- Query type: Aggregation with GROUP BY and HAVING
- Endpoint: `GET /api/reports/creators-with-min-tasks?minCount=`
- Tables: `Creator`, `Task`
- Behavior: Returns creators whose task count is at least a runtime threshold.

## 9. Nested Aggregation
- Query type: Nested aggregation with GROUP BY
- Endpoint: `GET /api/reports/projects/most-content`
- Tables: `Project`, `Content`
- Behavior: Returns project(s) tied for the maximum content count using nested aggregate logic.

## 10. Division
- Query type: Division
- Endpoint: `GET /api/reports/projects/:projectId/full-role-coverage`
- Tables: `Creator`, `ProjectRole`, `CreatorHoldsRole`
- Behavior: Finds creators who hold all roles required by the selected project.
