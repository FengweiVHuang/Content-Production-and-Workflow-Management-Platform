**University of British Columbia, Vancouver**  
*Department of Computer Science*
     
## CPSC 304 Project Cover Page
  
Milestone #: `3` 
  
Date: `2026-03-05`
  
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

The detailed backend API plan for this milestone is documented in [api.md](api.md). Please refer to that file for the planned endpoint groups, query mapping, and validation approach. The timeline below assigns those APIs and their related GUI/query work in an end-to-end feature ownership manner.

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

The schedule below is organized by end-to-end feature ownership. Each assigned block includes the SQL/query logic, backend API work, frontend flow, validation, and feature-level testing for that module.

| Window | Concrete Deliverables | Assigned Member |
| --- | --- | --- |
| Mar 7 - Mar 10 | Shared foundation: keep `GET /check-db-connection`, define common `/api/...` conventions, confirm shared response/error format, verify `sql/init_schema_seed.sql` reruns cleanly, and replace demo-only frontend navigation with project sections. | All members |
| Mar 11 - Mar 17 | Task workflow feature, end to end: implement task selection, insert, update, and joined-task queries; build the related backend endpoints; create the frontend task views/forms; add validation and feature-level tests for task ordering, FK handling, and success/error feedback. | Leo Liu |
| Mar 11 - Mar 17 | Project/content lifecycle feature, end to end: implement project list, project-content browsing, content detail, projection support, and the preferred cascade-delete flow; build matching backend endpoints and frontend flows; test projection ordering and cascade behavior against milestone requirements. | Fengwei Huang |
| Mar 11 - Mar 17 | Revision/comment/asset/publish feature, end to end: implement revision history, comment browsing, asset browsing, and publish-record views; build matching backend endpoints and frontend pages; validate that seeded data produces non-trivial outputs for these relations. | Matt Zhang |
| Mar 18 - Mar 24 | Complete assigned feature polish for the task workflow module: refine dynamic filters, ensure SQL rather than client logic handles selection/join behavior, and stabilize the task-related demo path. | Leo Liu |
| Mar 18 - Mar 24 | Complete assigned feature polish for the project/content module: finish projection UI and backend allowlist handling, verify content/project flows are non-CS-friendly, and document the delete/projection query mapping. | Fengwei Huang |
| Mar 18 - Mar 24 | Complete assigned feature polish for the revision/comment/asset/publish module: improve readability, finalize feature-level validation/error messages, and ensure the UI cleanly exposes content history and publishing context. | Matt Zhang |
| Mar 25 - Mar 31 | Implement and integrate task-oriented report queries such as GROUP BY and HAVING, expose them through backend endpoints and frontend actions, and verify outputs are non-trivial on live data. | Leo Liu |
| Mar 25 - Mar 31 | Implement and integrate nested aggregation or division reports centered on project/content/role coverage, connect them to frontend report views, and document the exact rubric mapping. | Fengwei Huang |
| Mar 25 - Mar 31 | Analytics and presentation pass for remaining report views: connect advanced report endpoints to the frontend, improve result presentation for non-CS users, and verify that report pages are demo-ready. | Matt Zhang |
| Apr 1 - Apr 3 | Integration pass: clean up repository, perform end-to-end testing across SQL/backend/frontend setup, and fix any mismatches between GUI assumptions and API responses. | All members |
| Apr 1 - Apr 3 | Milestone 4 artifact preparation: query inventory, schema-change summary, relation snapshots, query SQL for advanced reports, and file/line-number references. | Fengwei Huang |
| Apr 1 - Apr 3 | Demo preparation: SQL reset procedure, ordered walkthrough of the 10 queries, and alternate input cases for TA-driven testing. | Leo Liu |
| Apr 1 - Apr 3 | Final GUI polish: wording, layout cleanup, error clarity, and form defaults that support a smooth live demo. | Matt Zhang |
| Apr 4 | Milestone 4 finalization: submit cover page, runnable SQL script, and final PDF; freeze the code used for demo. | All members |
| Apr 5 | Submit Milestone 6 (individual/peer evaluation). | Each member individually |
| Apr 6 - Apr 9 | Milestone 5 rehearsal using frozen code only: walkthrough, SQL reset drill, technical Q&A practice, and verification that all 10 queries still behave as documented. | All members |
| Apr 10 | Milestone 5 demo submission/presentation. | All members |

## Workload Distribution

We intend the project work to be divided approximately equally among the three group members. All remaining tasks are assigned and balanced equally unless otherwise stated. Although responsibilities are grouped by module ownership, all members will assist with integration, testing, debugging, meeting preparation, and final review to ensure balanced contribution and shared understanding of the project.
---

# AI Acknowledgment

We did not use any AI tools in completing this assignment.
