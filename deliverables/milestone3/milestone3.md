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

## Summary

# Project Summary

Our project is a collaboration and workflow management database for small content creation teams. It tracks projects, content items, assigned tasks, revisions, comments, assets, and publishing records in a unified system. The database helps teams manage responsibilities, monitor progress, and identify the most up-to-date version of each content item.
---

## Timeline

# Milestone 3 Timeline and Task Breakdown

## Overview

Our team will implement a GUI-based content creation workflow management system using the course-supported JavaScript + Oracle stack. The final project will support managing projects, creators, content items, tasks, revisions, comments, assets, and publishing records through a frontend interface connected to backend API endpoints and Oracle queries. 

To keep the work balanced and realistic, we will use an end-to-end division approach: each member will take ownership of one major functional module and will be responsible for the corresponding frontend components, backend endpoints, SQL integration, testing, and documentation for that module. Shared setup, demo preparation, and repository maintenance will be completed by all members.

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

### Week 1: Environment Setup and Database Preparation
**Goal:** Make sure all team members can run the sample project and the database can be initialized reliably.

- Copy the sample project into the team repository
- Run the sample project on each team member’s computer
- Verify understanding of project structure (frontend files, backend files, SQL execution location)
- Prepare and test the SQL setup script:
  - combine DDL from Milestone 2
  - add INSERT statements with at least 5 tuples per table
  - verify the script runs without foreign key / constraint issues
- Add Milestone 1 and Milestone 2 deliverables to the repository
- Create Milestone 3 repository structure and initial documentation files
- Confirm that each group member has made at least one visible commit from their UBC GitHub account

### Week 2: Core Module Implementation
**Goal:** Build the first end-to-end functional modules and establish the frontend-backend-database workflow.

- Implement Project / Content module
  - frontend list / display components
  - backend routes for retrieving and creating records
  - Oracle SQL integration and validation
- Implement Task module
  - task viewing and insertion interface
  - backend endpoints for task retrieval and task update
  - task ordering and task status logic
- Connect frontend forms and result tables to backend endpoints
- Perform initial testing for insert / update style operations
- Record any schema or attribute naming adjustments needed for implementation consistency

### Week 3: Secondary Module Implementation and Integration
**Goal:** Extend the system to remaining major workflow features and improve usability.

- Implement Revision / Comment module
  - revision history display
  - comment display and insertion
  - resolved flag update flow
- Implement Asset / PublishRecord support
  - display assets and content-asset usage
  - display publishing records for content
- Improve user feedback and validation
  - invalid input handling
  - duplicate / missing foreign key situations
  - success / failure notifications
- Continue integration testing across frontend, backend, and Oracle
- Verify that all module-specific code is committed incrementally

### Week 4: Demo Readiness and Final Cleanup
**Goal:** Prepare for Milestone 4/5 implementation and ensure that all members can confidently explain and demo the system.

- Debug integration issues between modules
- Refine GUI layout and improve clarity for non-technical users
- Confirm that all required project functionality is mapped to future milestone deliverables
- Prepare internal demo flow:
  - how to reset the database
  - how to run the sample project
  - how to verify database changes
  - how each member will explain their code
- Rehearse:
  - making a commit
  - identifying frontend/backend/SQL locations
  - making a small frontend change and verifying it
- Finalize Milestone 3 documentation, including AI acknowledgment

## Task Breakdown and Assignment

### Fengwei Huang
**Primary ownership: Database setup, integration infrastructure, and asset/publishing support**

Tasks:
- Prepare `sql/init_schema_seed.sql` by combining DDL and seed data
- Ensure every relation has at least 5 tuples and that inserted tuples are useful for demo scenarios
- Test SQL setup execution and resolve foreign key / constraint ordering issues
- Support Oracle connection verification in the sample project
- Implement backend/database integration for Asset, Content-Asset usage, and PublishRecord related functionality
- Prepare database reset / verification steps for future demo use
- Help verify that the final repository structure and SQL artifacts are complete

Expected outputs:
- Runnable SQL setup file
- Verified database initialization workflow
- Asset / publishing related integration code
- Database demo support notes

### Matt
**Primary ownership: Project / Content module**

Tasks:
- Implement frontend pages/components for viewing projects and content items
- Build input forms or UI controls needed for creating / browsing project and content data
- Implement corresponding backend endpoints for Project and Content retrieval/insertion
- Connect frontend pages to backend API calls
- Test end-to-end behavior for project/content related operations
- Help refine GUI structure and usability

Expected outputs:
- Project/content frontend pages
- Related backend routes
- Verified end-to-end project/content workflow

### Leo
**Primary ownership: Task / Revision / Comment module**

Tasks:
- Implement frontend pages/components for task viewing and management
- Implement revision history and comment display UI
- Build backend endpoints for Task, Revision, and ContentComment related operations
- Support updating task status and comment resolved flag
- Validate task/revision/comment query correctness against Oracle
- Help prepare example workflows for future demo use

Expected outputs:
- Task/revision/comment frontend pages
- Related backend routes
- Verified end-to-end task/revision/comment workflow

### Shared Responsibilities (All Members)
The following tasks will be completed by all team members:
- Run the sample project individually on their own computers
- Understand the project structure well enough to answer mentor questions during the meeting
- Make at least one commit to the repository using the UBC GitHub account
- Participate equally in Milestone 3 meeting discussion
- Review Milestone 3 deliverables before submission
- Confirm and document AI tool usage status

## Workload Balance

We intend the project work to be divided approximately equally across the three group members. Although responsibilities are grouped by module ownership, all members will assist with integration, testing, debugging, meeting preparation, and final review to ensure balanced contribution and shared understanding of the project.
---

## AI Acknowledgment

# AI Acknowledgment

We did not use any AI tools in completing this assignment.
