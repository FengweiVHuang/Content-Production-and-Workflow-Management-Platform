const oracledb = require('oracledb');
const path = require('path');
const loadEnvFile = require('../utils/envUtil');

const envVariables = loadEnvFile(path.resolve(__dirname, '../../.env'));

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

oracledb.fetchAsString = [oracledb.CLOB];

const CONTENT_PROJECTION_COLUMNS = {
    content_id: 'content_id',
    project_id: 'project_id',
    title: 'title',
    content_type: 'content_type',
    planned_publish_date: 'planned_publish_date',
    current_state: 'current_state'
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}

function formatOracleDate(dateValue) {
    if (!dateValue) {
        return null;
    }

    if (!(dateValue instanceof Date)) {
        return String(dateValue);
    }

    const year = dateValue.getFullYear();
    const month = String(dateValue.getMonth() + 1).padStart(2, '0');
    const day = String(dateValue.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatOracleTimestamp(timestampValue) {
    if (!timestampValue) {
        return null;
    }

    if (!(timestampValue instanceof Date)) {
        return String(timestampValue);
    }

    const year = timestampValue.getFullYear();
    const month = String(timestampValue.getMonth() + 1).padStart(2, '0');
    const day = String(timestampValue.getDate()).padStart(2, '0');
    const hours = String(timestampValue.getHours()).padStart(2, '0');
    const minutes = String(timestampValue.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function formatContentFieldValue(columnName, value) {
    if (columnName === 'planned_publish_date') {
        return formatOracleDate(value);
    }

    return value;
}

async function projectExistsById(projectId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT 1
            FROM Project
            WHERE project_id = :projectId
            `,
            { projectId }
        );

        return result.rows.length > 0;
    });
}

async function contentExistsById(contentId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT 1
            FROM Content
            WHERE content_id = :contentId
            `,
            { contentId }
        );

        return result.rows.length > 0;
    });
}

async function fetchProjectsFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT project_id, title, start_date, status
            FROM Project
            ORDER BY project_id
            `,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((project) => ({
            project_id: project.PROJECT_ID,
            title: project.TITLE,
            start_date: formatOracleDate(project.START_DATE),
            status: project.STATUS
        }));
    });
}

async function fetchContentsByProjectId(projectId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT content_id, title, content_type, planned_publish_date, current_state
            FROM Content
            WHERE project_id = :projectId
            ORDER BY content_id
            `,
            { projectId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((content) => ({
            content_id: content.CONTENT_ID,
            title: content.TITLE,
            content_type: content.CONTENT_TYPE,
            planned_publish_date: formatOracleDate(content.PLANNED_PUBLISH_DATE),
            current_state: content.CURRENT_STATE
        }));
    });
}

async function fetchContentDetailById(contentId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT c.content_id,
                   c.project_id,
                   p.title AS project_title,
                   p.status AS project_status,
                   p.description AS project_description,
                   c.title,
                   c.content_type,
                   c.planned_publish_date,
                   c.current_state,
                   (SELECT COUNT(*)
                    FROM Revision r
                    WHERE r.content_id = c.content_id) AS revision_count,
                   (SELECT COUNT(*)
                    FROM ContentComment cc
                    WHERE cc.content_id = c.content_id) AS comment_count,
                   (SELECT COUNT(*)
                    FROM ContentComment cc
                    WHERE cc.content_id = c.content_id
                      AND cc.resolved_flag = 0) AS unresolved_comment_count,
                   (SELECT COUNT(*)
                    FROM ContentComment cc
                    WHERE cc.content_id = c.content_id
                      AND cc.resolved_flag = 0
                      AND cc.severity >= 3) AS escalated_open_comment_count,
                   (SELECT COUNT(*)
                    FROM ContentUsesAsset cua
                    WHERE cua.content_id = c.content_id) AS asset_count,
                   (SELECT COUNT(*)
                    FROM PublishRecord pr
                    WHERE pr.content_id = c.content_id) AS publish_count,
                   (SELECT MAX(r.created_at)
                    FROM Revision r
                    WHERE r.content_id = c.content_id) AS latest_revision_at,
                   (SELECT MAX(pr.publish_time)
                    FROM PublishRecord pr
                    WHERE pr.content_id = c.content_id) AS latest_publish_time
            FROM Content c
            JOIN Project p ON p.project_id = c.project_id
            WHERE c.content_id = :contentId
            `,
            { contentId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (!result.rows || result.rows.length === 0) {
            return null;
        }

        const content = result.rows[0];
        return {
            content_id: content.CONTENT_ID,
            project_id: content.PROJECT_ID,
            project_title: content.PROJECT_TITLE,
            project_status: content.PROJECT_STATUS,
            project_description: content.PROJECT_DESCRIPTION,
            title: content.TITLE,
            content_type: content.CONTENT_TYPE,
            planned_publish_date: formatOracleDate(content.PLANNED_PUBLISH_DATE),
            current_state: content.CURRENT_STATE,
            revision_count: content.REVISION_COUNT,
            comment_count: content.COMMENT_COUNT,
            unresolved_comment_count: content.UNRESOLVED_COMMENT_COUNT,
            escalated_open_comment_count: content.ESCALATED_OPEN_COMMENT_COUNT,
            asset_count: content.ASSET_COUNT,
            publish_count: content.PUBLISH_COUNT,
            latest_revision_at: formatOracleTimestamp(content.LATEST_REVISION_AT),
            latest_publish_time: formatOracleTimestamp(content.LATEST_PUBLISH_TIME)
        };
    });
}

async function fetchRevisionsByContentId(contentId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT r.rev_id,
                   r.created_at,
                   r.duration_sec,
                   r.summary,
                   r.export_path,
                   COUNT(cc.comment_id) AS comment_count,
                   NVL(SUM(CASE WHEN cc.resolved_flag = 0 THEN 1 ELSE 0 END), 0) AS open_comment_count
            FROM Revision r
            LEFT JOIN ContentComment cc
                ON cc.content_id = r.content_id
               AND cc.rev_id = r.rev_id
            WHERE r.content_id = :contentId
            GROUP BY r.rev_id, r.created_at, r.duration_sec, r.summary, r.export_path
            ORDER BY r.created_at DESC, r.rev_id DESC
            `,
            { contentId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((revision) => ({
            rev_id: revision.REV_ID,
            created_at: formatOracleTimestamp(revision.CREATED_AT),
            duration_sec: revision.DURATION_SEC,
            summary: revision.SUMMARY,
            export_path: revision.EXPORT_PATH,
            comment_count: revision.COMMENT_COUNT,
            open_comment_count: revision.OPEN_COMMENT_COUNT
        }));
    });
}

async function fetchCommentsByContentId(contentId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT cc.comment_id,
                   cc.rev_id,
                   cc.body_text,
                   cc.created_at,
                   cc.severity,
                   sp.escalation_required,
                   cc.resolved_flag
            FROM ContentComment cc
            JOIN SeverityPolicy sp ON sp.severity = cc.severity
            WHERE cc.content_id = :contentId
            ORDER BY cc.created_at DESC, cc.comment_id DESC
            `,
            { contentId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((comment) => ({
            comment_id: comment.COMMENT_ID,
            rev_id: comment.REV_ID,
            body_text: comment.BODY_TEXT,
            created_at: formatOracleTimestamp(comment.CREATED_AT),
            severity: comment.SEVERITY,
            escalation_required: Number(comment.ESCALATION_REQUIRED) === 1,
            resolved_flag: Number(comment.RESOLVED_FLAG) === 1
        }));
    });
}

async function fetchAssetsByContentId(contentId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT cua.asset_id,
                   et.asset_type,
                   a.file_extension,
                   a.file_path,
                   a.upload_time,
                   a.size_mb,
                   cua.start_time,
                   cua.end_time
            FROM ContentUsesAsset cua
            JOIN Asset a ON a.asset_id = cua.asset_id
            JOIN ExtensionType et ON et.file_extension = a.file_extension
            WHERE cua.content_id = :contentId
            ORDER BY cua.start_time, cua.asset_id
            `,
            { contentId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((asset) => ({
            asset_id: asset.ASSET_ID,
            asset_type: asset.ASSET_TYPE,
            file_extension: asset.FILE_EXTENSION,
            file_path: asset.FILE_PATH,
            upload_time: formatOracleTimestamp(asset.UPLOAD_TIME),
            size_mb: Number(asset.SIZE_MB),
            start_time: Number(asset.START_TIME),
            end_time: asset.END_TIME === null ? null : Number(asset.END_TIME)
        }));
    });
}

async function fetchPublishRecordsByContentId(contentId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT publish_id, platform, publish_time, url, visibility
            FROM PublishRecord
            WHERE content_id = :contentId
            ORDER BY publish_time DESC, publish_id DESC
            `,
            { contentId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((publishRecord) => ({
            publish_id: publishRecord.PUBLISH_ID,
            platform: publishRecord.PLATFORM,
            publish_time: formatOracleTimestamp(publishRecord.PUBLISH_TIME),
            url: publishRecord.URL,
            visibility: publishRecord.VISIBILITY
        }));
    });
}

async function projectContentsByColumns(projectId, columns) {
    const sanitizedColumns = [];

    for (const column of columns) {
        if (!CONTENT_PROJECTION_COLUMNS[column] || sanitizedColumns.includes(column)) {
            continue;
        }

        sanitizedColumns.push(column);
    }

    if (sanitizedColumns.length === 0) {
        throw new Error('At least one valid column must be selected.');
    }

    const selectClause = sanitizedColumns
        .map((column) => CONTENT_PROJECTION_COLUMNS[column])
        .join(', ');

    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT ${selectClause}
            FROM Content
            WHERE project_id = :projectId
            ORDER BY content_id
            `,
            { projectId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const rows = result.rows.map((row) => {
            const projectedRow = {};

            for (const column of sanitizedColumns) {
                projectedRow[column] = formatContentFieldValue(column, row[column.toUpperCase()]);
            }

            return projectedRow;
        });

        return {
            columns: sanitizedColumns,
            rows
        };
    });
}

async function deleteProjectById(projectId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            DELETE FROM Project
            WHERE project_id = :projectId
            `,
            { projectId },
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    });
}

async function fetchCreatorsWithFullRoleCoverage(projectId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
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
            `,
            { projectId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((creator) => ({
            creator_id: creator.CREATOR_ID,
            name: creator.NAME,
            email: creator.EMAIL
        }));
    });
}

async function fetchProjectsWithMostContent() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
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
            `,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map((project) => ({
            project_id: project.PROJECT_ID,
            title: project.TITLE,
            content_count: project.CONTENT_COUNT
        }));
    });
}

async function fetchDemotableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM DEMOTABLE');
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function initiateDemotable() {
    return await withOracleDB(async (connection) => {
        try {
            await connection.execute(`DROP TABLE DEMOTABLE`);
        } catch(err) {
            console.log('Table might not exist, proceeding to create...');
        }

        const result = await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
        return true;
    }).catch(() => {
        return false;
    });
}

async function insertDemotable(id, name) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)`,
            [id, name],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function updateNameDemotable(oldName, newName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
            [newName, oldName],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function countDemotable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT Count(*) FROM DEMOTABLE');
        return result.rows[0][0];
    }).catch(() => {
        return -1;
    });
}

module.exports = {
    testOracleConnection,
    projectExistsById,
    contentExistsById,
    fetchProjectsFromDb,
    fetchContentsByProjectId,
    fetchContentDetailById,
    fetchRevisionsByContentId,
    fetchCommentsByContentId,
    fetchAssetsByContentId,
    fetchPublishRecordsByContentId,
    projectContentsByColumns,
    deleteProjectById,
    fetchCreatorsWithFullRoleCoverage,
    fetchProjectsWithMostContent,
    fetchDemotableFromDb,
    initiateDemotable, 
    insertDemotable, 
    updateNameDemotable, 
    countDemotable
};
