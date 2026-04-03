# Milestone 4 Final Report (Group 79)

## 1. Final Project Description

Our final project is a collaboration and workflow management system for small content-creation teams.
It supports project planning, content lifecycle tracking, task management, revision and comment review,
asset linkage, publish history, and report-style analytics queries required by the milestone rubric.

Technically, the system is implemented as:
- Oracle SQL schema + seed data (`sql/init_schema_seed.sql`)
- Express backend (`backend/controllers/appController.js`, `backend/services/appService.js`)
- Frontend UI (`frontend/index.html`, `frontend/scripts.js`, `frontend/styles.css`)

## 2. Final Schema vs Previous Schema

Relative to the earlier milestone schema design, the final schema remained consistent with the intended
normalized model (Project, Content, Task, Revision, ContentComment, Asset, PublishRecord, role/membership tables,
and lookup/policy tables).

Finalization focused on:
- enforcing constraints and FK relationships in Oracle
- completing seed data for demo coverage and non-trivial report outputs
- aligning SQL/API implementation to the 10 required query categories

No denormalization pass was introduced in the final schema.

## 3. Database State After Running SQL Script

Canonical script: `deliverables/milestone4/init_schema_seed.sql`

### 3.1 Relation Overview (Columns + Seeded Tuples)

#### Creator
Columns: `creator_id, name, email, join_date, timezone`

| creator_id | name | email | join_date | timezone |
|---:|---|---|---|---|
| 1 | Fengwei Huang | fengwei@example.com | 2025-01-10 | America/Vancouver |
| 2 | Matt Zhang | matt@example.com | 2025-01-12 | America/Vancouver |
| 3 | Leo Liu | leo@example.com | 2025-01-15 | America/Vancouver |
| 4 | Alice Chen | alice@example.com | 2025-01-18 | America/Toronto |
| 5 | Bob Wang | bob@example.com | 2025-01-20 | Asia/Shanghai |

#### Project
Columns: `project_id, title, description, start_date, status`

| project_id | title | description | start_date | status |
|---:|---|---|---|---|
| 101 | Spring Product Launch | Campaign planning and content production for spring launch | 2025-02-01 | Active |
| 102 | Creator Collaboration Series | Multi-platform content collaboration project | 2025-02-05 | Active |
| 103 | Short Video Expansion | Short video production and review workflow | 2025-02-10 | Planning |
| 104 | Podcast Promotion | Podcast clips and publishing coordination | 2025-02-12 | Active |
| 105 | Archived Winter Campaign | Previous seasonal campaign records | 2024-11-20 | Completed |

#### Content
Columns: `content_id, project_id, title, content_type, planned_publish_date, current_state`

| content_id | project_id | title | content_type | planned_publish_date | current_state |
|---:|---:|---|---|---|---|
| 201 | 101 | Spring Launch Trailer | Video | 2025-03-01 | Draft |
| 202 | 101 | Spring Launch Poster | Image | 2025-03-03 | Review |
| 203 | 102 | Creator Spotlight Episode 1 | Video | 2025-03-05 | Scheduled |
| 204 | 103 | Short Video Teaser A | Video | 2025-03-07 | Draft |
| 205 | 104 | Podcast Promo Clip | Audio | 2025-03-09 | Published |
| 206 | 102 | Creator Spotlight Poster | Image | 2025-03-06 | Review |
| 207 | 102 | Creator Spotlight Behind-the-Scenes Clip | Video | 2025-03-08 | Draft |
| 208 | 101 | Spring Launch FAQ Graphic | Image | 2025-03-04 | Scheduled |
| 209 | 105 | Winter Campaign Recap Poster | Image | 2024-12-01 | Archived |

#### TaskStatus
Columns: `task_status, status_rank`

| task_status | status_rank |
|---|---:|
| Not Started | 1 |
| Drafting | 2 |
| Review | 3 |
| Scheduled | 4 |
| Completed | 5 |

#### SeverityPolicy
Columns: `severity, escalation_required`

| severity | escalation_required |
|---:|---:|
| 1 | 0 |
| 2 | 0 |
| 3 | 1 |
| 4 | 1 |
| 5 | 1 |

#### ExtensionType
Columns: `file_extension, asset_type`

| file_extension | asset_type |
|---|---|
| mp4 | Video |
| jpg | Image |
| png | Image |
| mp3 | Audio |
| pdf | Document |

#### Asset
Columns: `asset_id, file_path, file_extension, upload_time, size_mb`

| asset_id | file_path | file_extension | upload_time | size_mb |
|---:|---|---|---|---:|
| 301 | /assets/videos/spring_trailer_v1.mp4 | mp4 | 2025-02-01 10:00:00 | 120.50 |
| 302 | /assets/images/spring_poster_main.jpg | jpg | 2025-02-01 11:30:00 | 8.20 |
| 303 | /assets/images/creator_spotlight_cover.png | png | 2025-02-02 09:15:00 | 5.75 |
| 304 | /assets/audio/podcast_promo_clip.mp3 | mp3 | 2025-02-02 14:45:00 | 15.00 |
| 305 | /assets/docs/launch_brief.pdf | pdf | 2025-02-03 08:20:00 | 1.40 |

#### ProjectRole
Columns: `role_id, project_id, role_name, responsibilities, skill_level_required`

| role_id | project_id | role_name | responsibilities | skill_level_required |
|---:|---:|---|---|---:|
| 401 | 101 | Video Editor | Edit and finalize launch trailer content | 4 |
| 402 | 101 | Graphic Designer | Design poster and promotional visual assets | 3 |
| 403 | 102 | Script Writer | Prepare script and written plan for creator spotlight episode | 4 |
| 404 | 103 | Content Producer | Coordinate schedule and production planning for short video series | 5 |
| 405 | 104 | Audio Editor | Edit and package podcast promotional clip | 3 |
| 406 | 102 | Video Editor | Edit creator collaboration episode content | 4 |
| 407 | 102 | Thumbnail Designer | Design thumbnail and promo visual for spotlight episode | 3 |

#### ProjectMembership
Columns: `project_id, creator_id`

| project_id | creator_id |
|---:|---:|
| 101 | 1 |
| 101 | 2 |
| 102 | 1 |
| 102 | 2 |
| 102 | 3 |
| 103 | 4 |
| 104 | 5 |

#### CreatorHoldsRole
Columns: `creator_id, role_id`

| creator_id | role_id |
|---:|---:|
| 1 | 401 |
| 1 | 403 |
| 1 | 406 |
| 1 | 407 |
| 2 | 402 |
| 3 | 403 |
| 3 | 406 |
| 3 | 407 |
| 4 | 404 |
| 5 | 405 |

#### Task
Columns: `task_id, content_id, creator_id, task_name, priority, due_date, task_status`

| task_id | content_id | creator_id | task_name | priority | due_date | task_status |
|---:|---:|---:|---|---:|---|---|
| 501 | 201 | 1 | Edit launch trailer draft | 1 | 2025-02-20 | Drafting |
| 502 | 202 | 2 | Finalize poster design | 2 | 2025-02-22 | Review |
| 503 | 203 | 3 | Write spotlight script | 1 | 2025-02-24 | Completed |
| 504 | 204 | 4 | Plan teaser production | 3 | 2025-02-26 | Not Started |
| 505 | 205 | 5 | Prepare podcast promo release | 2 | 2025-02-28 | Scheduled |

#### PublishRecord
Columns: `publish_id, content_id, platform, publish_time, url, visibility`

| publish_id | content_id | platform | publish_time | url | visibility |
|---:|---:|---|---|---|---|
| 801 | 201 | YouTube | 2025-03-01 09:00:00 | https://example.com/spring-trailer | Public |
| 802 | 202 | Instagram | 2025-03-03 10:00:00 | https://example.com/spring-poster | Public |
| 803 | 203 | TikTok | 2025-03-05 11:00:00 | https://example.com/spotlight-ep1 | Unlisted |
| 804 | 204 | YouTube Shorts | 2025-03-07 12:00:00 | https://example.com/teaser-a | Private |
| 805 | 205 | Spotify | 2025-03-09 13:00:00 | https://example.com/podcast-promo | Public |

#### Revision
Columns: `content_id, rev_id, created_at, summary, export_path, duration_sec`

| content_id | rev_id | created_at | summary | export_path | duration_sec |
|---:|---:|---|---|---|---:|
| 201 | 601 | 2025-02-10 10:00:00 | First edited trailer cut | /exports/trailer_cut_v1.mp4 | 45 |
| 202 | 602 | 2025-02-11 14:00:00 | Poster draft revision | /exports/poster_draft_v1.jpg | 0 |
| 203 | 603 | 2025-02-12 09:30:00 | Spotlight episode rough edit | /exports/spotlight_ep1_v1.mp4 | 120 |
| 204 | 604 | 2025-02-13 16:20:00 | Teaser concept cut | /exports/teaser_a_v1.mp4 | 20 |
| 205 | 605 | 2025-02-14 11:10:00 | Podcast promo audio cut | /exports/podcast_promo_v1.mp3 | 30 |

#### ContentComment
Columns: `comment_id, content_id, rev_id, body_text, created_at, severity, resolved_flag`

| comment_id | content_id | rev_id | body_text | created_at | severity | resolved_flag |
|---:|---:|---:|---|---|---:|---:|
| 701 | 201 | 601 | Trailer pacing is good, but ending needs tightening. | 2025-02-10 12:00:00 | 2 | 0 |
| 702 | 202 | 602 | Poster title placement looks clear. | 2025-02-11 15:00:00 | 1 | 1 |
| 703 | 203 | 603 | Audio balance should be adjusted before release. | 2025-02-12 10:00:00 | 3 | 0 |
| 704 | 204 | 604 | Teaser visual hook works well. | 2025-02-13 17:00:00 | 2 | 1 |
| 705 | 205 | 605 | Need approval before publishing this audio clip. | 2025-02-14 12:00:00 | 4 | 0 |

#### ContentUsesAsset
Columns: `content_id, asset_id, start_time, end_time`

| content_id | asset_id | start_time | end_time |
|---:|---:|---:|---:|
| 201 | 301 | 0.000 | 45.000 |
| 202 | 302 | 0.000 | 10.000 |
| 203 | 303 | 0.000 | 120.000 |
| 204 | 301 | 5.000 | 20.000 |
| 205 | 304 | 0.000 | 30.000 |

#### Editor
Columns: `creator_id, software_pref, max_projects, render_capability`

| creator_id | software_pref | max_projects | render_capability |
|---:|---|---:|---|
| 1 | Premiere Pro | 4 | 4K |
| 2 | Photoshop | 5 | 2D |
| 3 | DaVinci Resolve | 3 | 4K |
| 4 | Final Cut Pro | 2 | 1080p |
| 5 | Audition | 6 | Audio |

#### Writer
Columns: `creator_id, writing_style, language, research_strength`

| creator_id | writing_style | language | research_strength |
|---:|---|---|---:|
| 1 | Promotional | English | 4 |
| 2 | Marketing | English | 3 |
| 3 | Interview | English | 5 |
| 4 | Short-form | English | 3 |
| 5 | Audio script | English | 4 |

#### Producer
Columns: `creator_id, budget_limit, approval_level, meeting_freq`

| creator_id | budget_limit | approval_level | meeting_freq |
|---:|---:|---:|---|
| 1 | 5000.00 | 2 | Weekly |
| 2 | 3000.00 | 1 | Biweekly |
| 3 | 8000.00 | 3 | Weekly |
| 4 | 4500.00 | 2 | Weekly |
| 5 | 2500.00 | 1 | Monthly |

### 3.2 Base Row Counts (after re-running script)

| Relation | Row Count |
|---|---:|
| Asset | 5 |
| Content | 9 |
| ContentComment | 5 |
| ContentUsesAsset | 5 |
| Creator | 5 |
| CreatorHoldsRole | 10 |
| Editor | 5 |
| ExtensionType | 5 |
| Producer | 5 |
| Project | 5 |
| ProjectMembership | 7 |
| ProjectRole | 7 |
| PublishRecord | 5 |
| Revision | 5 |
| SeverityPolicy | 5 |
| Task | 5 |
| TaskStatus | 5 |
| Writer | 5 |

## 4. SQL Query Inventory and Code Locations

Each rubric item is mapped to one SQL query implementation in `backend/services/appService.js`
(and exposed via one API route in `backend/controllers/appController.js`).

| # | Rubric Category | API Route | SQL Location | Route Location | SQL Statement Copy |
|---|---|---|---|---|---|
| 1 | Insert | `POST /api/tasks` | `createTask` at `backend/services/appService.js:785` | `backend/controllers/appController.js:645` | See Query 1 SQL below |
| 2 | Update | `PATCH /api/tasks/:taskId` | `updateTask` at `backend/services/appService.js:851` | `backend/controllers/appController.js:696` | See Query 2 SQL below |
| 3 | Delete (cascade) | `DELETE /api/projects/:projectId` | `deleteProjectById` at `backend/services/appService.js:899` | `backend/controllers/appController.js:764` | See Query 3 SQL below |
| 4 | Selection | `GET /api/tasks` | `fetchTasks` at `backend/services/appService.js:696` | `backend/controllers/appController.js:613` | See Query 4 SQL below |
| 5 | Projection | `POST /api/query/content-projection` | `projectContentsByColumns` at `backend/services/appService.js:648` | `backend/controllers/appController.js:589` | See Query 5 SQL below |
| 6 | Join | `GET /api/tasks/joined` | `fetchJoinedTasks` at `backend/services/appService.js:733` | `backend/controllers/appController.js:629` | See Query 6 SQL below |
| 7 | Aggregation (GROUP BY) | `GET /api/reports/tasks-per-creator` | `fetchTasksPerCreator` at `backend/services/appService.js:944` | `backend/controllers/appController.js:834` | See Section 5 |
| 8 | Aggregation (GROUP BY + HAVING) | `GET /api/reports/creators-with-min-tasks` | `fetchCreatorsWithMinTasks` at `backend/services/appService.js:968` | `backend/controllers/appController.js:843` | See Section 5 |
| 9 | Nested Aggregation | `GET /api/reports/projects/most-content` | `fetchProjectsWithMostContent` at `backend/services/appService.js:1024` | `backend/controllers/appController.js:882` | See Section 5 |
| 10 | Division | `GET /api/reports/projects/:projectId/full-role-coverage` | `fetchCreatorsWithFullRoleCoverage` at `backend/services/appService.js:993` | `backend/controllers/appController.js:859` | See Section 5 |

### 4.1 SQL Text for Queries 1-6

#### Query 1: Insert
```sql
INSERT INTO Task (task_id, content_id, creator_id, task_name, priority, due_date, task_status)
VALUES (:taskId, :contentId, :creatorId, :taskName, :priority, TO_DATE(:dueDate, 'YYYY-MM-DD'), :taskStatus)
```

#### Query 2: Update
```sql
UPDATE Task
SET <runtime non-empty patch fields>
WHERE task_id = :taskId
```

#### Query 3: Delete (cascade)
```sql
DELETE FROM Project
WHERE project_id = :projectId
```

#### Query 4: Selection
```sql
SELECT t.task_id,
       t.content_id,
       t.creator_id,
       t.task_name,
       t.priority,
       t.due_date,
       t.task_status,
       ts.status_rank
FROM Task t
JOIN TaskStatus ts ON ts.task_status = t.task_status
WHERE <runtime filters>
ORDER BY ts.status_rank, t.priority, t.due_date, t.task_id
```

#### Query 5: Projection
```sql
SELECT <validated selected columns>
FROM Content
WHERE project_id = :projectId
ORDER BY content_id
```

#### Query 6: Join
```sql
SELECT t.task_id,
       t.task_name,
       t.priority,
       t.due_date,
       t.task_status,
       ts.status_rank,
       c.content_id,
       c.title AS content_title,
       c.content_type,
       p.project_id,
       p.title AS project_title,
       cr.creator_id,
       cr.name AS creator_name,
       cr.email AS creator_email
FROM Task t
JOIN Content c ON c.content_id = t.content_id
JOIN Project p ON p.project_id = c.project_id
JOIN Creator cr ON cr.creator_id = t.creator_id
JOIN TaskStatus ts ON ts.task_status = t.task_status
WHERE <runtime filters>
ORDER BY ts.status_rank, t.priority, t.due_date, t.task_id
```

## 5. SQL Text + Brief Explanation for Queries 7-10

### Query 7: Aggregation with GROUP BY
```sql
SELECT c.creator_id,
       c.name,
       COUNT(t.task_id) AS task_count
FROM Creator c
LEFT JOIN Task t ON t.creator_id = c.creator_id
GROUP BY c.creator_id, c.name
ORDER BY task_count DESC, c.creator_id
```
This query counts tasks per creator. A `LEFT JOIN` keeps creators with zero tasks in the result.

### Query 8: Aggregation with GROUP BY + HAVING
```sql
SELECT c.creator_id,
       c.name,
       COUNT(t.task_id) AS task_count
FROM Creator c
JOIN Task t ON t.creator_id = c.creator_id
GROUP BY c.creator_id, c.name
HAVING COUNT(t.task_id) >= :minCount
ORDER BY task_count DESC, c.creator_id
```
This query returns only creators whose task count meets a runtime threshold (`:minCount`).

### Query 9: Nested Aggregation
```sql
SELECT p.project_id, p.title, COUNT(c.content_id) AS content_count
FROM Project p
LEFT JOIN Content c ON p.project_id = c.project_id
GROUP BY p.project_id, p.title
HAVING COUNT(c.content_id) = (
    SELECT MAX(content_cnt)
    FROM (
        SELECT COUNT(*) AS content_cnt
        FROM Content
        GROUP BY project_id
    )
)
ORDER BY p.project_id
```
This query finds the project(s) tied for the maximum number of content items using a nested aggregate subquery.

### Query 10: Division
```sql
SELECT c.creator_id, c.name, c.email
FROM Creator c
WHERE NOT EXISTS (
    SELECT pr.role_id
    FROM ProjectRole pr
    WHERE pr.project_id = :projectId
      AND NOT EXISTS (
          SELECT 1
          FROM CreatorHoldsRole chr
          WHERE chr.creator_id = c.creator_id
            AND chr.role_id = pr.role_id
      )
)
ORDER BY c.creator_id
```
This query implements relational division using double `NOT EXISTS`: it returns creators who hold every role required by the selected project.

## 6. Notes for Submission Packaging

- Required cover page is provided in `deliverables/milestone4/coverpage.md`.
- Single SQL script is provided in `deliverables/milestone4/init_schema_seed.sql`.
