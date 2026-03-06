**University of British Columbia, Vancouver**  
*Department of Computer Science*
  
## CPSC 304 Project Cover Page
  
 Milestone #: `3`
  
 Date: `2026/3/5`
  
 Group Number: `79` 
  
| Name | Student Number | CS Alias (Userid) | Preferred E-mail Address |
| --- | --- | --- | --- |
| Leo Liu | 90514423 | xliu163 | xliu163@student.ubc.ca |
| Fengwei Huang | 16567224 | fhuang08 | fhuang08@student.ubc.ca |
| Matt Zhang | 51627560 | mz0208 | mz0208@student.ubc.ca |
  
 By typing our names and student numbers in the above table, we certify that  
 the work in the attached assignment was performed solely by those whose  
 names and student IDs are included above.  
  
 In addition, we indicate that we are fully aware of the rules and consequences  
 of plagiarism, as set forth by the Department of Computer Science and the  
 University of British Columbia  

---

# Project Summary

Our project is a collaboration and workflow management database for small content creation teams. It tracks projects, content items, assigned tasks, revisions, comments, assets, and publishing records in a unified system. The database helps teams manage responsibilities, monitor progress, and identify the most up-to-date version of each content item.
---

# Timeline

## Overview

Our team will implement a GUI-based content creation workflow management system using the course-supported JavaScript + Oracle stack. The final project will support managing projects, creators, content items, tasks, revisions, comments, assets, and publishing records through a frontend interface connected to backend API endpoints and Oracle queries. 

To keep the work balanced and realistic, we will use an end-to-end division approach: each member will take ownership of one major functional module and will be responsible for the corresponding frontend components, backend endpoints, SQL integration, testing, and documentation for that module. Shared setup, demo preparation, and repository maintenance will be completed by all members.

The detailed backend API plan for this milestone is documented in `api.md`. Please refer to that file for the planned endpoint groups, query mapping, validation approach, and phased implementation order that this timeline follows.

## Planned Functional Scope

The implementation will focus on the following core project features:

1. **Project and Content Management**
   - View projects and related content items
   - Create and browse content records
   - Display key content state information

2. **Task Workflow Management**
   - View tasks assigned to creators
   - Create tasks and update task status / priority / due date
   - Display task ordering using status rank

3. **Revision and Comment Tracking**
   - View revision history for content
   - View and add content comments
   - Mark comments as resolved when appropriate

4. **Asset and Publishing Support**
   - View assets and their usage with content
   - View publishing records for content
   - Support demo scenarios involving content lifecycle and publication history

5. **Database Setup and Demo Support**
   - Maintain a single SQL setup file containing DDL and seed data
   - Ensure each relation has at least 5 tuples
   - Ensure the database can be recreated reliably for testing and demo purposes

## Timeline
### March 7 to April 10, 2026

The schedule below is organized around the API phases described in `api.md`, so each implementation block can be traced to a concrete set of planned endpoints and required SQL query categories.

| Window | Concrete Deliverables | Assigned Member |
| --- | --- | --- |
| Mar 7 - Mar 10 | Backend foundation pass: keep `GET /check-db-connection`, define `/api/...` route structure, shared `{ success, data, error }` response format, and service-layer naming aligned with the API plan. | Leo Liu |
| Mar 7 - Mar 10 | SQL and data readiness pass: verify `sql/init_schema_seed.sql` reruns cleanly, check constraints needed for task insert/update/delete, and identify any missing seed coverage for milestone queries. | Fengwei Huang |
| Mar 7 - Mar 10 | Frontend skeleton pass: replace demo navigation assumptions, add page/section structure for projects, tasks, reports, and query-driven forms. | Matt Zhang |
| Mar 11 - Mar 15 | Implement Phase 1 read APIs: projects, project content, content detail, tasks with filters, joined task view, revision history, comment history, assets, and publish-record browsing. | Leo Liu |
| Mar 11 - Mar 15 | Validate read-query outputs against schema and rubric expectations, especially task ordering, join usefulness, and seeded examples for comments/assets/publish records. | Fengwei Huang |
| Mar 11 - Mar 15 | Wire frontend read views to Phase 1 APIs with user-friendly result tables and loading/error states. | Matt Zhang |
| Mar 16 - Mar 21 | Implement Phase 2 mutation APIs: `POST /api/tasks`, `PATCH /api/tasks/:taskId`, and preferred cascade delete endpoint. Include bind variables, commit behavior, and readable FK/UNIQUE errors. | Leo Liu |
| Mar 16 - Mar 21 | Confirm milestone-query fit for insert, update, and delete; test cascade behavior and add or adjust seed tuples if some cases are too trivial. | Fengwei Huang |
| Mar 16 - Mar 21 | Build frontend forms for insert/update/delete with selectable tuples, validation feedback, and visible success/failure notifications. | Matt Zhang |
| Mar 22 - Mar 26 | Implement selection, join, and projection query support completely, including AND/OR filter logic and validated column allowlists for projection. | Leo Liu |
| Mar 22 - Mar 26 | Review the six runtime-input queries together to ensure none is a subset of another and that the SQL, not the client, performs filtering, projection, and ordering. | Fengwei Huang |
| Mar 22 - Mar 26 | Finish GUI flows for selection/projection/join, including clause builders, column pickers, and ordered result presentation. | Matt Zhang |
| Mar 27 - Mar 31 | Implement Phase 4 report APIs for GROUP BY, HAVING, nested aggregation, and division, using fixed SQL over live data. | Leo Liu |
| Mar 27 - Mar 31 | Validate report outputs for non-triviality, ensure division query semantics are defensible, and prepare the final mapping from rubric category to endpoint/query file. | Fengwei Huang |
| Mar 27 - Mar 31 | Add report pages/actions in the frontend and ensure advanced-query results are understandable without SQL knowledge. | Matt Zhang |
| Apr 1 - Apr 3 | Integration pass: remove remaining `DEMOTABLE` references, perform end-to-end testing across backend/frontend/SQL setup, and fix mismatches between GUI assumptions and API responses. | All members |
| Apr 1 - Apr 3 | Milestone 4 artifact preparation: query inventory, schema-change summary, relation snapshots, query SQL for advanced reports, and file/line-number references. | Fengwei Huang |
| Apr 1 - Apr 3 | Demo runbook preparation: SQL reset procedure, ordered walkthrough of the 10 queries, and alternate input cases for TA-driven testing. | Leo Liu |
| Apr 1 - Apr 3 | Final GUI polish: wording, layout cleanup, error clarity, and form defaults that support a smooth live demo. | Matt Zhang |
| Apr 4 | Milestone 4 finalization: submit cover page, runnable SQL script, and final PDF; freeze the code used for demo. | All members |
| Apr 5 | Submit Milestone 6 (individual/peer evaluation). | Each member individually |
| Apr 6 - Apr 9 | Milestone 5 rehearsal using frozen code only: timed walkthrough, SQL reset drill, technical Q&A practice, and verification that all 10 queries still behave as documented. | All members |
| Apr 10 | Milestone 5 demo submission/presentation. | All members |

## Workload Distribution

We intend the project work to be divided approximately equally across the three group members. Although responsibilities are grouped by module ownership, all members will assist with integration, testing, debugging, meeting preparation, and final review to ensure balanced contribution and shared understanding of the project.
---

# AI Acknowledgment

We did not use any AI tools in completing this assignment.
