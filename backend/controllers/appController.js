const express = require('express');
const appService = require('../services/appService');

const router = express.Router();

function sendSuccess(res, data, message) {
    const payload = { success: true, data };

    if (message) {
        payload.message = message;
    }

    res.json(payload);
}

function sendError(res, statusCode, errorMessage) {
    res.status(statusCode).json({
        success: false,
        error: errorMessage
    });
}

function parsePositiveInteger(rawValue) {
    const parsedValue = Number(rawValue);

    if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
        return null;
    }

    return parsedValue;
}

function parseRequiredText(rawValue, fieldName) {
    const textValue = typeof rawValue === 'string' ? rawValue.trim() : '';

    if (!textValue) {
        return { error: `${fieldName} must be a non-empty string.` };
    }

    return { value: textValue };
}

function isValidIsoDate(rawValue) {
    if (typeof rawValue !== 'string') {
        return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
        return false;
    }

    const parsedDate = new Date(`${rawValue}T00:00:00Z`);
    return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === rawValue;
}

function normalizeProjectPayload(rawPayload) {
    const payload = rawPayload && typeof rawPayload === 'object' ? rawPayload : {};

    const projectId = parsePositiveInteger(payload.project_id);
    if (!projectId) {
        return { error: 'project_id must be a positive whole number.' };
    }

    const title = parseRequiredText(payload.title, 'title');
    if (title.error) {
        return { error: title.error };
    }

    const status = parseRequiredText(payload.status, 'status');
    if (status.error) {
        return { error: status.error };
    }

    const startDate = String(payload.start_date || '').trim();
    if (!isValidIsoDate(startDate)) {
        return { error: 'start_date must follow YYYY-MM-DD format.' };
    }

    let description = null;
    if (payload.description !== undefined && payload.description !== null) {
        description = String(payload.description).trim();
        if (!description) {
            description = null;
        }
    }

    return {
        payload: {
            project_id: projectId,
            title: title.value,
            description,
            start_date: startDate,
            status: status.value
        }
    };
}

function normalizeContentPayload(rawPayload) {
    const payload = rawPayload && typeof rawPayload === 'object' ? rawPayload : {};

    const contentId = parsePositiveInteger(payload.content_id);
    if (!contentId) {
        return { error: 'content_id must be a positive whole number.' };
    }

    const projectId = parsePositiveInteger(payload.project_id);
    if (!projectId) {
        return { error: 'project_id must be a positive whole number.' };
    }

    const title = parseRequiredText(payload.title, 'title');
    if (title.error) {
        return { error: title.error };
    }

    const contentType = parseRequiredText(payload.content_type, 'content_type');
    if (contentType.error) {
        return { error: contentType.error };
    }

    const currentState = parseRequiredText(payload.current_state, 'current_state');
    if (currentState.error) {
        return { error: currentState.error };
    }

    let plannedPublishDate = null;
    if (payload.planned_publish_date !== undefined && payload.planned_publish_date !== null && payload.planned_publish_date !== '') {
        plannedPublishDate = String(payload.planned_publish_date).trim();
        if (!isValidIsoDate(plannedPublishDate)) {
            return { error: 'planned_publish_date must follow YYYY-MM-DD format.' };
        }
    }

    return {
        payload: {
            content_id: contentId,
            project_id: projectId,
            title: title.value,
            content_type: contentType.value,
            planned_publish_date: plannedPublishDate,
            current_state: currentState.value
        }
    };
}

function normalizeTaskFilters(query) {
    const normalizedFilters = { logic: 'and' };

    if (query.logic !== undefined) {
        const rawLogic = String(query.logic).toLowerCase();

        if (rawLogic !== 'and' && rawLogic !== 'or') {
            return { error: 'logic must be either "and" or "or".' };
        }

        normalizedFilters.logic = rawLogic;
    }

    if (query.contentId !== undefined) {
        const contentId = parsePositiveInteger(query.contentId);

        if (!contentId) {
            return { error: 'contentId must be a positive whole number.' };
        }

        normalizedFilters.contentId = contentId;
    }

    if (query.creatorId !== undefined) {
        const creatorId = parsePositiveInteger(query.creatorId);

        if (!creatorId) {
            return { error: 'creatorId must be a positive whole number.' };
        }

        normalizedFilters.creatorId = creatorId;
    }

    if (query.priority !== undefined) {
        const priority = parsePositiveInteger(query.priority);

        if (!priority) {
            return { error: 'priority must be a positive whole number.' };
        }

        normalizedFilters.priority = priority;
    }

    if (query.taskStatus !== undefined) {
        const taskStatus = String(query.taskStatus || '').trim();

        if (!taskStatus) {
            return { error: 'taskStatus must be a non-empty string.' };
        }

        normalizedFilters.taskStatus = taskStatus;
    }

    if (query.dueBefore !== undefined) {
        const dueBefore = String(query.dueBefore).trim();

        if (!isValidIsoDate(dueBefore)) {
            return { error: 'dueBefore must follow YYYY-MM-DD format.' };
        }

        normalizedFilters.dueBefore = dueBefore;
    }

    return { filters: normalizedFilters };
}

function normalizeTaskPayload(rawPayload, isPatch) {
    const payload = rawPayload && typeof rawPayload === 'object' ? rawPayload : {};
    const normalizedPayload = {};

    if (!isPatch || payload.task_id !== undefined) {
        if (isPatch) {
            return { error: 'task_id cannot be updated.' };
        }

        const taskId = parsePositiveInteger(payload.task_id);

        if (!taskId) {
            return { error: 'task_id must be a positive whole number.' };
        }

        normalizedPayload.task_id = taskId;
    }

    if (!isPatch || payload.content_id !== undefined) {
        if (isPatch) {
            return { error: 'content_id cannot be updated.' };
        }

        const contentId = parsePositiveInteger(payload.content_id);

        if (!contentId) {
            return { error: 'content_id must be a positive whole number.' };
        }

        normalizedPayload.content_id = contentId;
    }

    if (!isPatch || payload.creator_id !== undefined) {
        const creatorId = parsePositiveInteger(payload.creator_id);

        if (!creatorId) {
            return { error: 'creator_id must be a positive whole number.' };
        }

        normalizedPayload.creator_id = creatorId;
    }

    if (!isPatch || payload.task_name !== undefined) {
        const taskName = typeof payload.task_name === 'string' ? payload.task_name.trim() : '';

        if (!taskName) {
            return { error: 'task_name must be a non-empty string.' };
        }

        normalizedPayload.task_name = taskName;
    }

    if (!isPatch || payload.priority !== undefined) {
        const priority = parsePositiveInteger(payload.priority);

        if (!priority) {
            return { error: 'priority must be a positive whole number.' };
        }

        normalizedPayload.priority = priority;
    }

    if (!isPatch || payload.task_status !== undefined) {
        const taskStatus = typeof payload.task_status === 'string' ? payload.task_status.trim() : '';

        if (!taskStatus) {
            return { error: 'task_status must be a non-empty string.' };
        }

        normalizedPayload.task_status = taskStatus;
    }

    if (payload.due_date !== undefined) {
        if (payload.due_date === null || payload.due_date === '') {
            normalizedPayload.due_date = null;
        } else {
            const dueDate = String(payload.due_date).trim();

            if (!isValidIsoDate(dueDate)) {
                return { error: 'due_date must follow YYYY-MM-DD format.' };
            }

            normalizedPayload.due_date = dueDate;
        }
    } else if (!isPatch) {
        normalizedPayload.due_date = null;
    }

    if (!isPatch) {
        return { payload: normalizedPayload };
    }

    const patchFields = ['creator_id', 'task_name', 'priority', 'due_date', 'task_status'];
    const hasPatchField = patchFields.some((fieldName) => Object.prototype.hasOwnProperty.call(normalizedPayload, fieldName));

    if (!hasPatchField) {
        return { error: 'At least one updatable field is required: creator_id, task_name, priority, due_date, task_status.' };
    }

    return { payload: normalizedPayload };
}

function translateOracleError(error) {
    if (!error || typeof error !== 'object') {
        return null;
    }

    const errorNum = error.errorNum;

    if (errorNum === 1) {
        return { statusCode: 409, message: 'Unique constraint violation. The provided values already exist.' };
    }

    if (errorNum === 2291) {
        return { statusCode: 409, message: 'Foreign key constraint violation. One or more referenced rows do not exist.' };
    }

    if (errorNum === 2292) {
        return { statusCode: 409, message: 'Delete/update blocked by related child rows.' };
    }

    if (errorNum === 2290) {
        return { statusCode: 400, message: 'Check constraint violation. Please verify provided values.' };
    }

    if (errorNum === 1400) {
        return { statusCode: 400, message: 'A required field was null.' };
    }

    return null;
}

function sendTranslatedOracleError(res, err, fallbackStatusCode, fallbackMessage) {
    const translatedError = translateOracleError(err);

    if (translatedError) {
        sendError(res, translatedError.statusCode, translatedError.message);
        return;
    }

    sendError(res, fallbackStatusCode, fallbackMessage);
}

// ----------------------------------------------------------
// API endpoints
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

router.get('/api/projects', async (req, res) => {
    try {
        const projects = await appService.fetchProjectsFromDb();
        sendSuccess(res, projects);
    } catch (err) {
        sendError(res, 500, 'Unable to load projects right now.');
    }
});

router.post('/api/projects', async (req, res) => {
    const { payload, error } = normalizeProjectPayload(req.body);

    if (error) {
        sendError(res, 400, error);
        return;
    }

    try {
        const existingProject = await appService.projectExistsById(payload.project_id);

        if (existingProject) {
            sendError(res, 409, `Project ${payload.project_id} already exists.`);
            return;
        }

        const created = await appService.createProject(payload);

        if (!created) {
            sendError(res, 500, 'Project could not be created right now.');
            return;
        }

        const project = await appService.fetchProjectById(payload.project_id);
        sendSuccess(res, project, `Project ${payload.project_id} was created.`);
    } catch (err) {
        sendTranslatedOracleError(res, err, 500, 'Unable to create project right now.');
    }
});

router.get('/api/projects/:projectId/content', async (req, res) => {
    const projectId = parsePositiveInteger(req.params.projectId);

    if (!projectId) {
        sendError(res, 400, 'Project ID must be a positive whole number.');
        return;
    }

    try {
        const projectExists = await appService.projectExistsById(projectId);

        if (!projectExists) {
            sendError(res, 404, `Project ${projectId} was not found.`);
            return;
        }

        const contents = await appService.fetchContentsByProjectId(projectId);
        sendSuccess(res, contents);
    } catch (err) {
        sendError(res, 500, `Unable to load content for project ${projectId}.`);
    }
});

router.get('/api/content/:contentId', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId);

    if (!contentId) {
        sendError(res, 400, 'Content ID must be a positive whole number.');
        return;
    }

    try {
        const content = await appService.fetchContentDetailById(contentId);

        if (!content) {
            sendError(res, 404, `Content ${contentId} was not found.`);
            return;
        }

        sendSuccess(res, content);
    } catch (err) {
        sendError(res, 500, `Unable to load the detail view for content ${contentId}.`);
    }
});

router.get('/api/content/:contentId/revisions', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId);

    if (!contentId) {
        sendError(res, 400, 'Content ID must be a positive whole number.');
        return;
    }

    try {
        const contentExists = await appService.contentExistsById(contentId);

        if (!contentExists) {
            sendError(res, 404, `Content ${contentId} was not found.`);
            return;
        }

        const revisions = await appService.fetchRevisionsByContentId(contentId);
        sendSuccess(res, revisions);
    } catch (err) {
        sendError(res, 500, `Unable to load revision history for content ${contentId}.`);
    }
});

router.get('/api/content/:contentId/comments', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId);

    if (!contentId) {
        sendError(res, 400, 'Content ID must be a positive whole number.');
        return;
    }

    try {
        const contentExists = await appService.contentExistsById(contentId);

        if (!contentExists) {
            sendError(res, 404, `Content ${contentId} was not found.`);
            return;
        }

        const comments = await appService.fetchCommentsByContentId(contentId);
        sendSuccess(res, comments);
    } catch (err) {
        sendError(res, 500, `Unable to load review comments for content ${contentId}.`);
    }
});

router.get('/api/content/:contentId/assets', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId);

    if (!contentId) {
        sendError(res, 400, 'Content ID must be a positive whole number.');
        return;
    }

    try {
        const contentExists = await appService.contentExistsById(contentId);

        if (!contentExists) {
            sendError(res, 404, `Content ${contentId} was not found.`);
            return;
        }

        const assets = await appService.fetchAssetsByContentId(contentId);
        sendSuccess(res, assets);
    } catch (err) {
        sendError(res, 500, `Unable to load asset usage for content ${contentId}.`);
    }
});

router.get('/api/assets', async (req, res) => {
    try {
        const assets = await appService.fetchAssetsFromDb();
        sendSuccess(res, assets);
    } catch (err) {
        sendError(res, 500, 'Unable to load assets right now.');
    }
});

router.get('/api/content/:contentId/publish-records', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId);

    if (!contentId) {
        sendError(res, 400, 'Content ID must be a positive whole number.');
        return;
    }

    try {
        const contentExists = await appService.contentExistsById(contentId);

        if (!contentExists) {
            sendError(res, 404, `Content ${contentId} was not found.`);
            return;
        }

        const publishRecords = await appService.fetchPublishRecordsByContentId(contentId);
        sendSuccess(res, publishRecords);
    } catch (err) {
        sendError(res, 500, `Unable to load publishing history for content ${contentId}.`);
    }
});

router.post('/api/content', async (req, res) => {
    const { payload, error } = normalizeContentPayload(req.body);

    if (error) {
        sendError(res, 400, error);
        return;
    }

    try {
        const [projectExists, contentExists] = await Promise.all([
            appService.projectExistsById(payload.project_id),
            appService.contentExistsById(payload.content_id)
        ]);

        if (!projectExists) {
            sendError(res, 404, `Project ${payload.project_id} was not found.`);
            return;
        }

        if (contentExists) {
            sendError(res, 409, `Content ${payload.content_id} already exists.`);
            return;
        }

        const created = await appService.createContent(payload);

        if (!created) {
            sendError(res, 500, 'Content could not be created right now.');
            return;
        }

        const content = await appService.fetchContentById(payload.content_id);
        sendSuccess(res, content, `Content ${payload.content_id} was created.`);
    } catch (err) {
        sendTranslatedOracleError(res, err, 500, 'Unable to create content right now.');
    }
});

router.post('/api/query/content-projection', async (req, res) => {
    const projectId = parsePositiveInteger(req.body.projectId);
    const columns = Array.isArray(req.body.columns) ? req.body.columns : [];

    if (!projectId) {
        sendError(res, 400, 'Project ID must be a positive whole number.');
        return;
    }

    try {
        const projectExists = await appService.projectExistsById(projectId);

        if (!projectExists) {
            sendError(res, 404, `Project ${projectId} was not found.`);
            return;
        }

        const projectedContents = await appService.projectContentsByColumns(projectId, columns);
        sendSuccess(res, projectedContents);
    } catch (err) {
        sendTranslatedOracleError(res, err, 400, err.message || 'Unable to apply the requested projection.');
    }
});

router.get('/api/tasks', async (req, res) => {
    const { filters, error } = normalizeTaskFilters(req.query);

    if (error) {
        sendError(res, 400, error);
        return;
    }

    try {
        const tasks = await appService.fetchTasks(filters);
        sendSuccess(res, tasks);
    } catch (err) {
        sendError(res, 500, 'Unable to load tasks right now.');
    }
});

router.get('/api/tasks/joined', async (req, res) => {
    const { filters, error } = normalizeTaskFilters(req.query);

    if (error) {
        sendError(res, 400, error);
        return;
    }

    try {
        const joinedTasks = await appService.fetchJoinedTasks(filters);
        sendSuccess(res, joinedTasks);
    } catch (err) {
        sendError(res, 500, 'Unable to load joined task workflow right now.');
    }
});

router.post('/api/tasks', async (req, res) => {
    const { payload, error } = normalizeTaskPayload(req.body, false);

    if (error) {
        sendError(res, 400, error);
        return;
    }

    try {
        const [contentExists, creatorExists, taskStatusExists] = await Promise.all([
            appService.contentExistsById(payload.content_id),
            appService.creatorExistsById(payload.creator_id),
            appService.taskStatusExists(payload.task_status)
        ]);

        if (!contentExists) {
            sendError(res, 404, `Content ${payload.content_id} was not found.`);
            return;
        }

        if (!creatorExists) {
            sendError(res, 404, `Creator ${payload.creator_id} was not found.`);
            return;
        }

        if (!taskStatusExists) {
            sendError(res, 404, `Task status '${payload.task_status}' was not found.`);
            return;
        }

        const duplicateTaskName = await appService.taskNameExistsForContent(payload.content_id, payload.task_name);

        if (duplicateTaskName) {
            sendError(res, 409, `Task name '${payload.task_name}' already exists for content ${payload.content_id}.`);
            return;
        }

        const created = await appService.createTask(payload);

        if (!created) {
            sendError(res, 500, 'Task could not be created right now.');
            return;
        }

        const createdTask = await appService.fetchTaskById(payload.task_id);
        sendSuccess(res, createdTask, `Task ${payload.task_id} was created.`);
    } catch (err) {
        sendTranslatedOracleError(res, err, 500, 'Unable to create task right now.');
    }
});

router.patch('/api/tasks/:taskId', async (req, res) => {
    const taskId = parsePositiveInteger(req.params.taskId);

    if (!taskId) {
        sendError(res, 400, 'Task ID must be a positive whole number.');
        return;
    }

    const { payload, error } = normalizeTaskPayload(req.body, true);

    if (error) {
        sendError(res, 400, error);
        return;
    }

    try {
        const existingTask = await appService.fetchTaskById(taskId);

        if (!existingTask) {
            sendError(res, 404, `Task ${taskId} was not found.`);
            return;
        }

        if (payload.creator_id !== undefined) {
            const creatorExists = await appService.creatorExistsById(payload.creator_id);

            if (!creatorExists) {
                sendError(res, 404, `Creator ${payload.creator_id} was not found.`);
                return;
            }
        }

        if (payload.task_status !== undefined) {
            const taskStatusExists = await appService.taskStatusExists(payload.task_status);

            if (!taskStatusExists) {
                sendError(res, 404, `Task status '${payload.task_status}' was not found.`);
                return;
            }
        }

        if (payload.task_name !== undefined) {
            const duplicateTaskName = await appService.taskNameExistsForContent(
                existingTask.content_id,
                payload.task_name,
                taskId
            );

            if (duplicateTaskName) {
                sendError(res, 409, `Task name '${payload.task_name}' already exists for content ${existingTask.content_id}.`);
                return;
            }
        }

        const updated = await appService.updateTask(taskId, payload);

        if (!updated) {
            sendError(res, 500, `Task ${taskId} could not be updated right now.`);
            return;
        }

        const updatedTask = await appService.fetchTaskById(taskId);
        sendSuccess(res, updatedTask, `Task ${taskId} was updated.`);
    } catch (err) {
        sendTranslatedOracleError(res, err, 500, `Unable to update task ${taskId} right now.`);
    }
});

router.delete('/api/projects/:projectId', async (req, res) => {
    const projectId = parsePositiveInteger(req.params.projectId);

    if (!projectId) {
        sendError(res, 400, 'Project ID must be a positive whole number.');
        return;
    }

    try {
        const deleted = await appService.deleteProjectById(projectId);

        if (!deleted) {
            sendError(res, 404, `Project ${projectId} was not found or has already been deleted.`);
            return;
        }

        sendSuccess(res, null, `Project ${projectId} was deleted.`);
    } catch (err) {
        sendTranslatedOracleError(res, err, 500, `Unable to delete project ${projectId} right now.`);
    }
});

router.delete('/api/content/:contentId', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId);

    if (!contentId) {
        sendError(res, 400, 'Content ID must be a positive whole number.');
        return;
    }

    try {
        const deleted = await appService.deleteContentById(contentId);

        if (!deleted) {
            sendError(res, 404, `Content ${contentId} was not found or has already been deleted.`);
            return;
        }

        sendSuccess(
            res,
            null,
            `Content ${contentId} was deleted. Related tasks, revisions, comments, and publish records were removed by cascade if present.`
        );
    } catch (err) {
        sendTranslatedOracleError(res, err, 500, `Unable to delete content ${contentId} right now.`);
    }
});

router.delete('/api/tasks/:taskId', async (req, res) => {
    const taskId = parsePositiveInteger(req.params.taskId);

    if (!taskId) {
        sendError(res, 400, 'Task ID must be a positive whole number.');
        return;
    }

    try {
        const deleted = await appService.deleteTaskById(taskId);

        if (!deleted) {
            sendError(res, 404, `Task ${taskId} was not found or has already been deleted.`);
            return;
        }

        sendSuccess(res, null, `Task ${taskId} was deleted.`);
    } catch (err) {
        sendTranslatedOracleError(res, err, 500, `Unable to delete task ${taskId} right now.`);
    }
});

router.get('/api/reports/tasks-per-creator', async (req, res) => {
    try {
        const reportRows = await appService.fetchTasksPerCreator();
        sendSuccess(res, reportRows);
    } catch (err) {
        sendError(res, 500, 'Unable to run the tasks-per-creator report right now.');
    }
});

router.get('/api/reports/creators-with-min-tasks', async (req, res) => {
    const minCount = parsePositiveInteger(req.query.minCount);

    if (!minCount) {
        sendError(res, 400, 'minCount must be a positive whole number.');
        return;
    }

    try {
        const reportRows = await appService.fetchCreatorsWithMinTasks(minCount);
        sendSuccess(res, reportRows);
    } catch (err) {
        sendError(res, 500, 'Unable to run the creators-with-min-tasks report right now.');
    }
});

router.get('/api/reports/projects/:projectId/full-role-coverage', async (req, res) => {
    const projectId = parsePositiveInteger(req.params.projectId);

    if (!projectId) {
        sendError(res, 400, 'Project ID must be a positive whole number.');
        return;
    }

    try {
        const projectExists = await appService.projectExistsById(projectId);

        if (!projectExists) {
            sendError(res, 404, `Project ${projectId} was not found.`);
            return;
        }

        const creators = await appService.fetchCreatorsWithFullRoleCoverage(projectId);
        sendSuccess(res, creators);
    } catch (err) {
        sendError(res, 500, `Unable to run the role coverage report for project ${projectId}.`);
    }
});

router.get('/api/reports/projects/most-content', async (req, res) => {
    try {
        const projects = await appService.fetchProjectsWithMostContent();
        sendSuccess(res, projects);
    } catch (err) {
        sendError(res, 500, 'Unable to run the most-content project report right now.');
    }
});

// legacy scaffold routes kept temporarily during migration
router.get('/demotable', async (req, res) => {
    const tableContent = await appService.fetchDemotableFromDb();
    res.json({ data: tableContent });
});

router.post('/initiate-demotable', async (req, res) => {
    const initiateResult = await appService.initiateDemotable();
    if (initiateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post('/insert-demotable', async (req, res) => {
    const { id, name } = req.body;
    const insertResult = await appService.insertDemotable(id, name);
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post('/update-name-demotable', async (req, res) => {
    const { oldName, newName } = req.body;
    const updateResult = await appService.updateNameDemotable(oldName, newName);
    if (updateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/count-demotable', async (req, res) => {
    const tableCount = await appService.countDemotable();
    if (tableCount >= 0) {
        res.json({
            success: true,
            count: tableCount
        });
    } else {
        res.status(500).json({
            success: false,
            count: tableCount
        });
    }
});

module.exports = router;
