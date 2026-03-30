-- Project Database Initialization Script
-- Contains schema DDL and seed data for the project database

-- =========================================
-- DROP TABLES
-- =========================================

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE ContentComment CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE ContentUsesAsset CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE PublishRecord CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Task CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE CreatorHoldsRole CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE ProjectMembership CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Revision CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE ProjectRole CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Asset CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Producer CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Writer CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Editor CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Content CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE SeverityPolicy CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE TaskStatus CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE ExtensionType CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Project CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE Creator CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN RAISE; END IF;
END;
/

-- =========================================
-- CREATE TABLES
-- =========================================

CREATE TABLE Creator (
    creator_id INT PRIMARY KEY,
    name VARCHAR2(100) NOT NULL,
    email VARCHAR2(255) NOT NULL UNIQUE,
    join_date DATE NOT NULL,
    timezone VARCHAR2(50) NOT NULL
);

CREATE TABLE Project (
    project_id INT PRIMARY KEY,
    title VARCHAR2(200) NOT NULL,
    description CLOB,
    start_date DATE NOT NULL,
    status VARCHAR2(30) NOT NULL
);

CREATE TABLE Content (
    content_id INT PRIMARY KEY,
    project_id INT NOT NULL,
    title VARCHAR2(200) NOT NULL,
    content_type VARCHAR2(50) NOT NULL,
    planned_publish_date DATE,
    current_state VARCHAR2(30) NOT NULL,
    CONSTRAINT uq_content UNIQUE (project_id, title),
    FOREIGN KEY (project_id)
        REFERENCES Project(project_id)
        ON DELETE CASCADE
);

CREATE TABLE TaskStatus (
    task_status VARCHAR2(30) PRIMARY KEY,
    status_rank INT NOT NULL
);

CREATE TABLE SeverityPolicy (
    severity INT PRIMARY KEY,
    escalation_required NUMBER(1) NOT NULL,
    CHECK (escalation_required IN (0,1))
);

CREATE TABLE ExtensionType (
    file_extension VARCHAR2(10) PRIMARY KEY,
    asset_type VARCHAR2(50) NOT NULL
);

CREATE TABLE Asset (
    asset_id INT PRIMARY KEY,
    file_path VARCHAR2(500) NOT NULL UNIQUE,
    file_extension VARCHAR2(10) NOT NULL,
    upload_time TIMESTAMP NOT NULL,
    size_mb NUMBER(10,2) NOT NULL,
    CHECK (size_mb >= 0),
    FOREIGN KEY (file_extension)
        REFERENCES ExtensionType(file_extension)
);

CREATE TABLE ProjectRole (
    role_id INT PRIMARY KEY,
    project_id INT NOT NULL,
    role_name VARCHAR2(100) NOT NULL,
    responsibilities CLOB,
    skill_level_required INT NOT NULL,
    CONSTRAINT uq_projectrole UNIQUE (project_id, role_name),
    FOREIGN KEY (project_id)
        REFERENCES Project(project_id)
        ON DELETE CASCADE
);

CREATE TABLE ProjectMembership (
    project_id INT NOT NULL,
    creator_id INT NOT NULL,
    PRIMARY KEY (project_id, creator_id),
    FOREIGN KEY (project_id)
        REFERENCES Project(project_id)
        ON DELETE CASCADE,
    FOREIGN KEY (creator_id)
        REFERENCES Creator(creator_id)
        ON DELETE CASCADE
);

CREATE TABLE CreatorHoldsRole (
    creator_id INT NOT NULL,
    role_id INT NOT NULL,
    PRIMARY KEY (creator_id, role_id),
    FOREIGN KEY (creator_id)
        REFERENCES Creator(creator_id)
        ON DELETE CASCADE,
    FOREIGN KEY (role_id)
        REFERENCES ProjectRole(role_id)
        ON DELETE CASCADE
);

CREATE TABLE Task (
    task_id INT PRIMARY KEY,
    content_id INT NOT NULL,
    creator_id INT NOT NULL,
    task_name VARCHAR2(200) NOT NULL,
    priority INT NOT NULL,
    due_date DATE,
    task_status VARCHAR2(30) NOT NULL,
    CONSTRAINT uq_task UNIQUE (content_id, task_name),
    FOREIGN KEY (content_id)
        REFERENCES Content(content_id)
        ON DELETE CASCADE,
    FOREIGN KEY (creator_id)
        REFERENCES Creator(creator_id),
    FOREIGN KEY (task_status)
        REFERENCES TaskStatus(task_status)
);

CREATE TABLE PublishRecord (
    publish_id INT PRIMARY KEY,
    content_id INT NOT NULL,
    platform VARCHAR2(50) NOT NULL,
    publish_time TIMESTAMP NOT NULL,
    url VARCHAR2(500) NOT NULL UNIQUE,
    visibility VARCHAR2(30) NOT NULL,
    FOREIGN KEY (content_id)
        REFERENCES Content(content_id)
        ON DELETE CASCADE
);

CREATE TABLE Revision (
    content_id INT NOT NULL,
    rev_id INT NOT NULL,
    created_at TIMESTAMP NOT NULL,
    summary CLOB,
    export_path VARCHAR2(500),
    duration_sec INT NOT NULL,
    PRIMARY KEY (content_id, rev_id),
    CHECK (duration_sec >= 0),
    FOREIGN KEY (content_id)
        REFERENCES Content(content_id)
        ON DELETE CASCADE
);

CREATE TABLE ContentComment (
    comment_id INT PRIMARY KEY,
    content_id INT NOT NULL,
    rev_id INT NOT NULL,
    body_text CLOB NOT NULL,
    created_at TIMESTAMP NOT NULL,
    severity INT NOT NULL,
    resolved_flag NUMBER(1) NOT NULL,
    CHECK (resolved_flag IN (0,1)),
    FOREIGN KEY (content_id, rev_id)
        REFERENCES Revision(content_id, rev_id)
        ON DELETE CASCADE,
    FOREIGN KEY (severity)
        REFERENCES SeverityPolicy(severity)
);

CREATE TABLE ContentUsesAsset (
    content_id INT NOT NULL,
    asset_id INT NOT NULL,
    start_time NUMBER(10,3) NOT NULL,
    end_time NUMBER(10,3),
    PRIMARY KEY (content_id, asset_id, start_time),
    CHECK (end_time IS NULL OR end_time >= start_time),
    FOREIGN KEY (content_id)
        REFERENCES Content(content_id)
        ON DELETE CASCADE,
    FOREIGN KEY (asset_id)
        REFERENCES Asset(asset_id)
        ON DELETE CASCADE
);

CREATE TABLE Editor (
    creator_id INT PRIMARY KEY,
    software_pref VARCHAR2(200),
    max_projects INT NOT NULL,
    render_capability VARCHAR2(100),
    CHECK (max_projects >= 0),
    FOREIGN KEY (creator_id)
        REFERENCES Creator(creator_id)
        ON DELETE CASCADE
);

CREATE TABLE Writer (
    creator_id INT PRIMARY KEY,
    writing_style VARCHAR2(100),
    language VARCHAR2(50) NOT NULL,
    research_strength INT NOT NULL,
    FOREIGN KEY (creator_id)
        REFERENCES Creator(creator_id)
        ON DELETE CASCADE
);

CREATE TABLE Producer (
    creator_id INT PRIMARY KEY,
    budget_limit NUMBER(12,2) NOT NULL,
    approval_level INT NOT NULL,
    meeting_freq VARCHAR2(50),
    CHECK (budget_limit >= 0),
    FOREIGN KEY (creator_id)
        REFERENCES Creator(creator_id)
        ON DELETE CASCADE
);

-- =========================================
-- INSERT DATA
-- =========================================

INSERT INTO Creator (creator_id, name, email, join_date, timezone) VALUES (1, 'Fengwei Huang', 'fengwei@example.com', DATE '2025-01-10', 'America/Vancouver');
INSERT INTO Creator (creator_id, name, email, join_date, timezone) VALUES (2, 'Matt Zhang', 'matt@example.com', DATE '2025-01-12', 'America/Vancouver');
INSERT INTO Creator (creator_id, name, email, join_date, timezone) VALUES (3, 'Leo Liu', 'leo@example.com', DATE '2025-01-15', 'America/Vancouver');
INSERT INTO Creator (creator_id, name, email, join_date, timezone) VALUES (4, 'Alice Chen', 'alice@example.com', DATE '2025-01-18', 'America/Toronto');
INSERT INTO Creator (creator_id, name, email, join_date, timezone) VALUES (5, 'Bob Wang', 'bob@example.com', DATE '2025-01-20', 'Asia/Shanghai');

INSERT INTO Project (project_id, title, description, start_date, status) VALUES (101, 'Spring Product Launch', 'Campaign planning and content production for spring launch', DATE '2025-02-01', 'Active');
INSERT INTO Project (project_id, title, description, start_date, status) VALUES (102, 'Creator Collaboration Series', 'Multi-platform content collaboration project', DATE '2025-02-05', 'Active');
INSERT INTO Project (project_id, title, description, start_date, status) VALUES (103, 'Short Video Expansion', 'Short video production and review workflow', DATE '2025-02-10', 'Planning');
INSERT INTO Project (project_id, title, description, start_date, status) VALUES (104, 'Podcast Promotion', 'Podcast clips and publishing coordination', DATE '2025-02-12', 'Active');
INSERT INTO Project (project_id, title, description, start_date, status) VALUES (105, 'Archived Winter Campaign', 'Previous seasonal campaign records', DATE '2024-11-20', 'Completed');

INSERT INTO TaskStatus (task_status, status_rank) VALUES ('Not Started', 1);
INSERT INTO TaskStatus (task_status, status_rank) VALUES ('Drafting', 2);
INSERT INTO TaskStatus (task_status, status_rank) VALUES ('Review', 3);
INSERT INTO TaskStatus (task_status, status_rank) VALUES ('Scheduled', 4);
INSERT INTO TaskStatus (task_status, status_rank) VALUES ('Completed', 5);

INSERT INTO SeverityPolicy (severity, escalation_required) VALUES (1, 0);
INSERT INTO SeverityPolicy (severity, escalation_required) VALUES (2, 0);
INSERT INTO SeverityPolicy (severity, escalation_required) VALUES (3, 1);
INSERT INTO SeverityPolicy (severity, escalation_required) VALUES (4, 1);
INSERT INTO SeverityPolicy (severity, escalation_required) VALUES (5, 1);

INSERT INTO ExtensionType (file_extension, asset_type) VALUES ('mp4', 'Video');
INSERT INTO ExtensionType (file_extension, asset_type) VALUES ('jpg', 'Image');
INSERT INTO ExtensionType (file_extension, asset_type) VALUES ('png', 'Image');
INSERT INTO ExtensionType (file_extension, asset_type) VALUES ('mp3', 'Audio');
INSERT INTO ExtensionType (file_extension, asset_type) VALUES ('pdf', 'Document');

INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (201, 101, 'Spring Launch Trailer', 'Video', DATE '2025-03-01', 'Draft');

INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (202, 101, 'Spring Launch Poster', 'Image', DATE '2025-03-03', 'Review');

INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (203, 102, 'Creator Spotlight Episode 1', 'Video', DATE '2025-03-05', 'Scheduled');

INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (204, 103, 'Short Video Teaser A', 'Video', DATE '2025-03-07', 'Draft');

INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (205, 104, 'Podcast Promo Clip', 'Audio', DATE '2025-03-09', 'Published');

INSERT INTO Asset (asset_id, file_path, file_extension, upload_time, size_mb)
VALUES (301, '/assets/videos/spring_trailer_v1.mp4', 'mp4', TIMESTAMP '2025-02-01 10:00:00', 120.50);

INSERT INTO Asset (asset_id, file_path, file_extension, upload_time, size_mb)
VALUES (302, '/assets/images/spring_poster_main.jpg', 'jpg', TIMESTAMP '2025-02-01 11:30:00', 8.20);

INSERT INTO Asset (asset_id, file_path, file_extension, upload_time, size_mb)
VALUES (303, '/assets/images/creator_spotlight_cover.png', 'png', TIMESTAMP '2025-02-02 09:15:00', 5.75);

INSERT INTO Asset (asset_id, file_path, file_extension, upload_time, size_mb)
VALUES (304, '/assets/audio/podcast_promo_clip.mp3', 'mp3', TIMESTAMP '2025-02-02 14:45:00', 15.00);

INSERT INTO Asset (asset_id, file_path, file_extension, upload_time, size_mb)
VALUES (305, '/assets/docs/launch_brief.pdf', 'pdf', TIMESTAMP '2025-02-03 08:20:00', 1.40);

INSERT INTO ProjectRole (role_id, project_id, role_name, responsibilities, skill_level_required)
VALUES (401, 101, 'Video Editor', 'Edit and finalize launch trailer content', 4);

INSERT INTO ProjectRole (role_id, project_id, role_name, responsibilities, skill_level_required)
VALUES (402, 101, 'Graphic Designer', 'Design poster and promotional visual assets', 3);

INSERT INTO ProjectRole (role_id, project_id, role_name, responsibilities, skill_level_required)
VALUES (403, 102, 'Script Writer', 'Prepare script and written plan for creator spotlight episode', 4);

INSERT INTO ProjectRole (role_id, project_id, role_name, responsibilities, skill_level_required)
VALUES (404, 103, 'Content Producer', 'Coordinate schedule and production planning for short video series', 5);

INSERT INTO ProjectRole (role_id, project_id, role_name, responsibilities, skill_level_required)
VALUES (405, 104, 'Audio Editor', 'Edit and package podcast promotional clip', 3);

INSERT INTO ProjectMembership (project_id, creator_id) VALUES (101, 1);
INSERT INTO ProjectMembership (project_id, creator_id) VALUES (101, 2);
INSERT INTO ProjectMembership (project_id, creator_id) VALUES (102, 3);
INSERT INTO ProjectMembership (project_id, creator_id) VALUES (103, 4);
INSERT INTO ProjectMembership (project_id, creator_id) VALUES (104, 5);

INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (1, 401);
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (2, 402);
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (3, 403);
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (4, 404);
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (5, 405);

INSERT INTO Task (task_id, content_id, creator_id, task_name, due_date, task_status, priority)
VALUES (501, 201, 1, 'Edit launch trailer draft', DATE '2025-02-20', 'Drafting', 1);

INSERT INTO Task (task_id, content_id, creator_id, task_name, due_date, task_status, priority)
VALUES (502, 202, 2, 'Finalize poster design', DATE '2025-02-22', 'Review', 2);

INSERT INTO Task (task_id, content_id, creator_id, task_name, due_date, task_status, priority)
VALUES (503, 203, 3, 'Write spotlight script', DATE '2025-02-24', 'Completed', 1);

INSERT INTO Task (task_id, content_id, creator_id, task_name, due_date, task_status, priority)
VALUES (504, 204, 4, 'Plan teaser production', DATE '2025-02-26', 'Not Started', 3);

INSERT INTO Task (task_id, content_id, creator_id, task_name, due_date, task_status, priority)
VALUES (505, 205, 5, 'Prepare podcast promo release', DATE '2025-02-28', 'Scheduled', 2);

INSERT INTO Revision (rev_id, content_id, created_at, duration_sec, summary, export_path)
VALUES (601, 201, TIMESTAMP '2025-02-10 10:00:00', 45, 'First edited trailer cut', '/exports/trailer_cut_v1.mp4');

INSERT INTO Revision (rev_id, content_id, created_at, duration_sec, summary, export_path)
VALUES (602, 202, TIMESTAMP '2025-02-11 14:00:00', 0, 'Poster draft revision', '/exports/poster_draft_v1.jpg');

INSERT INTO Revision (rev_id, content_id, created_at, duration_sec, summary, export_path)
VALUES (603, 203, TIMESTAMP '2025-02-12 09:30:00', 120, 'Spotlight episode rough edit', '/exports/spotlight_ep1_v1.mp4');

INSERT INTO Revision (rev_id, content_id, created_at, duration_sec, summary, export_path)
VALUES (604, 204, TIMESTAMP '2025-02-13 16:20:00', 20, 'Teaser concept cut', '/exports/teaser_a_v1.mp4');

INSERT INTO Revision (rev_id, content_id, created_at, duration_sec, summary, export_path)
VALUES (605, 205, TIMESTAMP '2025-02-14 11:10:00', 30, 'Podcast promo audio cut', '/exports/podcast_promo_v1.mp3');

INSERT INTO ContentComment (comment_id, content_id, rev_id, body_text, created_at, severity, resolved_flag)
VALUES (701, 201, 601, 'Trailer pacing is good, but ending needs tightening.', TIMESTAMP '2025-02-10 12:00:00', 2, 0);

INSERT INTO ContentComment (comment_id, content_id, rev_id, body_text, created_at, severity, resolved_flag)
VALUES (702, 202, 602, 'Poster title placement looks clear.', TIMESTAMP '2025-02-11 15:00:00', 1, 1);

INSERT INTO ContentComment (comment_id, content_id, rev_id, body_text, created_at, severity, resolved_flag)
VALUES (703, 203, 603, 'Audio balance should be adjusted before release.', TIMESTAMP '2025-02-12 10:00:00', 3, 0);

INSERT INTO ContentComment (comment_id, content_id, rev_id, body_text, created_at, severity, resolved_flag)
VALUES (704, 204, 604, 'Teaser visual hook works well.', TIMESTAMP '2025-02-13 17:00:00', 2, 1);

INSERT INTO ContentComment (comment_id, content_id, rev_id, body_text, created_at, severity, resolved_flag)
VALUES (705, 205, 605, 'Need approval before publishing this audio clip.', TIMESTAMP '2025-02-14 12:00:00', 4, 0);

INSERT INTO PublishRecord (publish_id, content_id, platform, url, publish_time, visibility)
VALUES (801, 201, 'YouTube', 'https://example.com/spring-trailer', TIMESTAMP '2025-03-01 09:00:00', 'Public');

INSERT INTO PublishRecord (publish_id, content_id, platform, url, publish_time, visibility)
VALUES (802, 202, 'Instagram', 'https://example.com/spring-poster', TIMESTAMP '2025-03-03 10:00:00', 'Public');

INSERT INTO PublishRecord (publish_id, content_id, platform, url, publish_time, visibility)
VALUES (803, 203, 'TikTok', 'https://example.com/spotlight-ep1', TIMESTAMP '2025-03-05 11:00:00', 'Unlisted');

INSERT INTO PublishRecord (publish_id, content_id, platform, url, publish_time, visibility)
VALUES (804, 204, 'YouTube Shorts', 'https://example.com/teaser-a', TIMESTAMP '2025-03-07 12:00:00', 'Private');

INSERT INTO PublishRecord (publish_id, content_id, platform, url, publish_time, visibility)
VALUES (805, 205, 'Spotify', 'https://example.com/podcast-promo', TIMESTAMP '2025-03-09 13:00:00', 'Public');

INSERT INTO ContentUsesAsset (content_id, asset_id, start_time, end_time)
VALUES (201, 301, 0, 45);

INSERT INTO ContentUsesAsset (content_id, asset_id, start_time, end_time)
VALUES (202, 302, 0, 10);

INSERT INTO ContentUsesAsset (content_id, asset_id, start_time, end_time)
VALUES (203, 303, 0, 120);

INSERT INTO ContentUsesAsset (content_id, asset_id, start_time, end_time)
VALUES (204, 301, 5, 20);

INSERT INTO ContentUsesAsset (content_id, asset_id, start_time, end_time)
VALUES (205, 304, 0, 30);

INSERT INTO Editor (creator_id, software_pref, max_projects, render_capability)
VALUES (1, 'Premiere Pro', 4, '4K');

INSERT INTO Editor (creator_id, software_pref, max_projects, render_capability)
VALUES (2, 'Photoshop', 5, '2D');

INSERT INTO Editor (creator_id, software_pref, max_projects, render_capability)
VALUES (3, 'DaVinci Resolve', 3, '4K');

INSERT INTO Editor (creator_id, software_pref, max_projects, render_capability)
VALUES (4, 'Final Cut Pro', 2, '1080p');

INSERT INTO Editor (creator_id, software_pref, max_projects, render_capability)
VALUES (5, 'Audition', 6, 'Audio');

INSERT INTO Writer (creator_id, language, writing_style, research_strength)
VALUES (1, 'English', 'Promotional', 4);

INSERT INTO Writer (creator_id, language, writing_style, research_strength)
VALUES (2, 'English', 'Marketing', 3);

INSERT INTO Writer (creator_id, language, writing_style, research_strength)
VALUES (3, 'English', 'Interview', 5);

INSERT INTO Writer (creator_id, language, writing_style, research_strength)
VALUES (4, 'English', 'Short-form', 3);

INSERT INTO Writer (creator_id, language, writing_style, research_strength)
VALUES (5, 'English', 'Audio script', 4);

INSERT INTO Producer (creator_id, budget_limit, approval_level, meeting_freq)
VALUES (1, 5000.00, 2, 'Weekly');

INSERT INTO Producer (creator_id, budget_limit, approval_level, meeting_freq)
VALUES (2, 3000.00, 1, 'Biweekly');

INSERT INTO Producer (creator_id, budget_limit, approval_level, meeting_freq)
VALUES (3, 8000.00, 3, 'Weekly');

INSERT INTO Producer (creator_id, budget_limit, approval_level, meeting_freq)
VALUES (4, 4500.00, 2, 'Weekly');

INSERT INTO Producer (creator_id, budget_limit, approval_level, meeting_freq)
VALUES (5, 2500.00, 1, 'Monthly');

-- =========================================
-- FENGWEI ADDITIONS FOR PROJECT/CONTENT DEMO
-- =========================================

-- More content so project/content browsing and most-content report are less trivial
INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (206, 102, 'Creator Spotlight Poster', 'Image', DATE '2025-03-06', 'Review');

INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (207, 102, 'Creator Spotlight Behind-the-Scenes Clip', 'Video', DATE '2025-03-08', 'Draft');

INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (208, 101, 'Spring Launch FAQ Graphic', 'Image', DATE '2025-03-04', 'Scheduled');

-- Give archived project some content so cascade delete is easier to demo
INSERT INTO Content (content_id, project_id, title, content_type, planned_publish_date, current_state)
VALUES (209, 105, 'Winter Campaign Recap Poster', 'Image', DATE '2024-12-01', 'Archived');

-- Add more roles to project 102 so division is meaningful
INSERT INTO ProjectRole (role_id, project_id, role_name, responsibilities, skill_level_required)
VALUES (406, 102, 'Video Editor', 'Edit creator collaboration episode content', 4);

INSERT INTO ProjectRole (role_id, project_id, role_name, responsibilities, skill_level_required)
VALUES (407, 102, 'Thumbnail Designer', 'Design thumbnail and promo visual for spotlight episode', 3);

-- Optional but more realistic: make more creators members of project 102
INSERT INTO ProjectMembership (project_id, creator_id) VALUES (102, 1);
INSERT INTO ProjectMembership (project_id, creator_id) VALUES (102, 2);

-- Make division query return non-empty and not-too-trivial results
-- Creator 3 covers all roles in project 102
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (3, 406);
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (3, 407);

-- Creator 1 also covers all roles in project 102
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (1, 403);
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (1, 406);
INSERT INTO CreatorHoldsRole (creator_id, role_id) VALUES (1, 407);

COMMIT;
