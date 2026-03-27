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

    return dateValue.toISOString().split('T')[0];
}

function formatContentFieldValue(columnName, value) {
    if (columnName === 'planned_publish_date') {
        return formatOracleDate(value);
    }

    return value;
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
    }).catch(() => {
        return [];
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
    }).catch(() => {
        return [];
    });
}

async function fetchContentDetailById(contentId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT content_id, project_id, title, content_type, planned_publish_date, current_state
            FROM Content
            WHERE content_id = :contentId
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
            title: content.TITLE,
            content_type: content.CONTENT_TYPE,
            planned_publish_date: formatOracleDate(content.PLANNED_PUBLISH_DATE),
            current_state: content.CURRENT_STATE
        };
    }).catch(() => {
        return null;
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
    }).catch(() => {
        return false;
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
    }).catch(() => {
        return [];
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
    }).catch(() => {
        return [];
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
    fetchProjectsFromDb,
    fetchContentsByProjectId,
    fetchContentDetailById,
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
