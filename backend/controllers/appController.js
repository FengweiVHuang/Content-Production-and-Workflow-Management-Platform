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

function parsePositiveInteger(rawValue, fieldLabel) {
    const parsedValue = Number(rawValue);

    if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
        return null;
    }

    return parsedValue;
}

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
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

router.get('/api/projects/:projectId/contents', async (req, res) => {
    const projectId = parsePositiveInteger(req.params.projectId, 'Project ID');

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

router.get('/api/contents/:contentId', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId, 'Content ID');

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

router.get('/api/contents/:contentId/revisions', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId, 'Content ID');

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

router.get('/api/contents/:contentId/comments', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId, 'Content ID');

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

router.get('/api/contents/:contentId/assets', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId, 'Content ID');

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

router.get('/api/contents/:contentId/publish-records', async (req, res) => {
    const contentId = parsePositiveInteger(req.params.contentId, 'Content ID');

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

router.post('/api/contents/projection', async (req, res) => {
    const projectId = parsePositiveInteger(req.body.projectId, 'Project ID');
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
        sendError(res, 400, err.message || 'Unable to apply the requested projection.');
    }
});

router.delete('/api/projects/:projectId', async (req, res) => {
    const projectId = parsePositiveInteger(req.params.projectId, 'Project ID');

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
        sendError(res, 500, `Unable to delete project ${projectId} right now.`);
    }
});

router.get('/api/reports/projects/:projectId/full-role-coverage', async (req, res) => {
    const projectId = parsePositiveInteger(req.params.projectId, 'Project ID');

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

router.get('/demotable', async (req, res) => {
    const tableContent = await appService.fetchDemotableFromDb();
    res.json({data: tableContent});
});

router.post("/initiate-demotable", async (req, res) => {
    const initiateResult = await appService.initiateDemotable();
    if (initiateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/insert-demotable", async (req, res) => {
    const { id, name } = req.body;
    const insertResult = await appService.insertDemotable(id, name);
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/update-name-demotable", async (req, res) => {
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
