# Fengwei Query Inventory

## 1. Projection
- Query type: Projection
- Endpoint: POST /api/contents/projection
- Tables: Content
- Backend files:
  - appController.js: lines 41-56
  - appService.js: lines 18-25, 97-103, 183-229
- Frontend files:
  - index.html: lines 76-100
  - scripts.js: lines 117-145, 306-339, 484-497
- What it does: User selects columns and order, and SQL only fetches those selected columns in that order.

## 2. Cascade Delete
- Query type: Delete
- Endpoint: DELETE /api/projects/:projectId
- Tables: Project, Content
- Backend files:
  - appController.js: lines 58-74
  - appService.js: lines 231-246
- Frontend files:
  - index.html: lines 27-39
  - scripts.js: lines 76-100, 161-178, 234-267, 471-474
- What it does: Delete a project and let related content be deleted by cascade.

## 3. Division
- Query type: Division
- Endpoint: GET /api/reports/projects/:projectId/full-role-coverage
- Tables: Creator, ProjectRole, CreatorHoldsRole
- Backend files:
  - appController.js: lines 76-86
  - appService.js: lines 248-279
- Frontend files:
  - index.html: lines 42-58
  - scripts.js: lines 76-114, 179-197, 269-289, 464-468, 498
- What it does: Find creators who cover all roles for a selected project.

## 4. Nested Aggregation
- Query type: Nested Aggregation with GROUP BY
- Endpoint: GET /api/reports/projects/most-content
- Tables: Project, Content
- Backend files:
  - appController.js: lines 88-91
  - appService.js: lines 281-311
- Frontend files:
  - index.html: lines 61-73
  - scripts.js: lines 199-212, 291-304, 499
- What it does: Find the project(s) with the largest number of content items.
