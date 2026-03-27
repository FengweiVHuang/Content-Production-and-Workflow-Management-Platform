const express = require('express');
const appService = require('../services/appService');

const router = express.Router();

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
    const projects = await appService.fetchProjectsFromDb();
    res.json(projects);
});

router.get('/api/projects/:projectId/contents', async (req, res) => {
    const projectId = Number(req.params.projectId);
    const contents = await appService.fetchContentsByProjectId(projectId);
    res.json(contents);
});

router.get('/api/contents/:contentId', async (req, res) => {
    const contentId = Number(req.params.contentId);
    const content = await appService.fetchContentDetailById(contentId);

    if (!content) {
        res.status(404).json({ error: 'Content not found' });
        return;
    }

    res.json(content);
});

router.post('/api/contents/projection', async (req, res) => {
    const projectId = Number(req.body.projectId);
    const columns = Array.isArray(req.body.columns) ? req.body.columns : [];

    if (!Number.isInteger(projectId)) {
        res.status(400).json({ error: 'A valid projectId is required.' });
        return;
    }

    try {
        const projectedContents = await appService.projectContentsByColumns(projectId, columns);
        res.json(projectedContents);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.delete('/api/projects/:projectId', async (req, res) => {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId)) {
        res.status(400).json({ error: 'A valid projectId is required.' });
        return;
    }

    const deleted = await appService.deleteProjectById(projectId);

    if (!deleted) {
        res.status(404).json({ error: 'Project not found or could not be deleted.' });
        return;
    }

    res.json({ success: true });
});

router.get('/api/reports/projects/:projectId/full-role-coverage', async (req, res) => {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId)) {
        res.status(400).json({ error: 'A valid projectId is required.' });
        return;
    }

    const creators = await appService.fetchCreatorsWithFullRoleCoverage(projectId);
    res.json(creators);
});

router.get('/api/reports/projects/most-content', async (req, res) => {
    const projects = await appService.fetchProjectsWithMostContent();
    res.json(projects);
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
