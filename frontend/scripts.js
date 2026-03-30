const columnLabels = {
    content_id: 'Content ID',
    project_id: 'Project ID',
    title: 'Title',
    content_type: 'Content Type',
    planned_publish_date: 'Planned Publish Date',
    current_state: 'Current State'
};

let currentProjectId = null;
let currentContentId = null;
let selectedProjectionColumns = [];

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);

    if (!section) {
        return;
    }

    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updateWorkflowStatus(stepMessage = '') {
    const projectPill = document.getElementById('selected-project-pill');
    const contentPill = document.getElementById('selected-content-pill');
    const stepLabel = document.getElementById('workflow-step-label');

    if (projectPill) {
        projectPill.textContent = Number.isInteger(currentProjectId)
            ? `Project #${currentProjectId} selected`
            : 'No project selected';
    }

    if (contentPill) {
        contentPill.textContent = Number.isInteger(currentContentId)
            ? `Content #${currentContentId} open`
            : 'No content selected';
    }

    if (!stepLabel) {
        return;
    }

    if (stepMessage) {
        stepLabel.textContent = stepMessage;
        return;
    }

    if (!Number.isInteger(currentProjectId)) {
        stepLabel.textContent = 'Start by loading projects, then open one to continue.';
        return;
    }

    if (!Number.isInteger(currentContentId)) {
        stepLabel.textContent = `Project ${currentProjectId} is active. Open a content item to load the workspace.`;
        return;
    }

    stepLabel.textContent = `Workspace is focused on content ${currentContentId}. You can now run reports or inspect history.`;
}

function extractData(payload) {
    if (payload && typeof payload === 'object' && payload !== null && 'data' in payload) {
        return payload.data;
    }

    return payload;
}

async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const message = typeof payload === 'object' && payload !== null
            ? payload.error || payload.message || 'Request failed.'
            : payload || 'Request failed.';

        throw new Error(message);
    }

    return payload;
}

function setFeedback(elementId, message = '', state = 'info') {
    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    if (!message) {
        element.hidden = true;
        element.textContent = '';
        element.dataset.state = '';
        return;
    }

    element.hidden = false;
    element.dataset.state = state;
    element.textContent = message;
}

function setDetailValue(elementId, value, fallback = 'Not available') {
    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    element.textContent = value ?? fallback;
}

function createBadge(label, tone = 'neutral') {
    const badge = document.createElement('span');
    badge.className = `badge badge-${tone}`;
    badge.textContent = label;
    return badge;
}

function createLink(url, label = 'Open') {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
    link.className = 'inline-link';
    link.textContent = label;
    return link;
}

function appendTextCell(row, text, className = '') {
    const cell = document.createElement('td');

    if (className) {
        cell.className = className;
    }

    cell.textContent = text ?? '—';
    row.appendChild(cell);
    return cell;
}

function appendNodeCell(row, node, className = '') {
    const cell = document.createElement('td');

    if (className) {
        cell.className = className;
    }

    if (node) {
        cell.appendChild(node);
    } else {
        cell.textContent = '—';
    }

    row.appendChild(cell);
    return cell;
}

function renderEmptyRow(tbody, columnCount, message) {
    tbody.innerHTML = '';
    const row = document.createElement('tr');
    row.className = 'empty-row';

    const cell = document.createElement('td');
    cell.colSpan = columnCount;
    cell.textContent = message;
    row.appendChild(cell);
    tbody.appendChild(row);
}

function formatDuration(totalSeconds) {
    if (totalSeconds === null || totalSeconds === undefined) {
        return '—';
    }

    const value = Number(totalSeconds);

    if (!Number.isFinite(value)) {
        return '—';
    }

    if (value < 60) {
        return `${value}s`;
    }

    const minutes = Math.floor(value / 60);
    const seconds = value % 60;

    if (seconds === 0) {
        return `${minutes}m`;
    }

    return `${minutes}m ${seconds}s`;
}

function formatUsageTime(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return '—';
    }

    const numericValue = Number(value);

    if (Number.isInteger(numericValue)) {
        return `${numericValue}s`;
    }

    return `${numericValue.toFixed(3).replace(/\.?0+$/, '')}s`;
}

function formatUsageWindow(startTime, endTime) {
    if (endTime === null || endTime === undefined) {
        return `${formatUsageTime(startTime)} onward`;
    }

    return `${formatUsageTime(startTime)} to ${formatUsageTime(endTime)}`;
}

function getSeverityTone(severity) {
    if (severity >= 4) {
        return 'danger';
    }

    if (severity === 3) {
        return 'warning';
    }

    if (severity === 2) {
        return 'accent';
    }

    return 'success';
}

function getVisibilityTone(visibility) {
    if (visibility === 'Private') {
        return 'danger';
    }

    if (visibility === 'Unlisted') {
        return 'warning';
    }

    return 'success';
}

function setDbStatus(message, state) {
    const statusElement = document.getElementById('dbStatus');

    statusElement.textContent = message;
    statusElement.dataset.state = state;
}

async function checkDbConnection() {
    const loadingGif = document.getElementById('loadingGif');

    try {
        const response = await fetch('/check-db-connection', {
            method: 'GET'
        });
        const statusText = await response.text();

        setDbStatus(statusText, statusText === 'connected' ? 'success' : 'error');
    } catch (error) {
        setDbStatus('unable to connect', 'error');
    } finally {
        loadingGif.style.display = 'none';
    }
}

async function fetchAndDisplayUsers() {
    const tableBody = document.querySelector('#demotable tbody');

    try {
        const responseData = await fetchJson('/demotable', {
            method: 'GET'
        });
        const demotableRows = extractData(responseData) || responseData.data || [];

        if (!Array.isArray(demotableRows) || demotableRows.length === 0) {
            renderEmptyRow(tableBody, 2, 'The demo table is empty.');
            return;
        }

        tableBody.innerHTML = '';

        demotableRows.forEach((user) => {
            const row = document.createElement('tr');
            user.forEach((field) => {
                appendTextCell(row, field);
            });
            tableBody.appendChild(row);
        });
    } catch (error) {
        renderEmptyRow(tableBody, 2, 'Unable to load demo table rows.');
    }
}

function renderProjectTable(projects) {
    const tbody = document.querySelector('#projects-table tbody');

    if (!Array.isArray(projects) || projects.length === 0) {
        renderEmptyRow(tbody, 5, 'No projects are available.');
        return;
    }

    tbody.innerHTML = '';

    projects.forEach((project) => {
        const row = document.createElement('tr');
        appendTextCell(row, project.project_id);
        appendTextCell(row, project.title);
        appendTextCell(row, project.start_date);
        appendTextCell(row, project.status);

        const actionCell = document.createElement('td');
        actionCell.className = 'table-actions';

        const viewButton = document.createElement('button');
        viewButton.type = 'button';
        viewButton.className = 'secondary-button view-contents-button';
        viewButton.dataset.projectId = project.project_id;
        viewButton.textContent = 'View Contents';

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'ghost-button delete-project-button';
        deleteButton.dataset.projectId = project.project_id;
        deleteButton.textContent = 'Delete Project';

        actionCell.appendChild(viewButton);
        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        tbody.appendChild(row);
    });
}

async function loadProjects() {
    setFeedback('project-feedback', 'Loading projects...', 'info');

    try {
        const projectPayload = await fetchJson('/api/projects');
        const projects = extractData(projectPayload);
        const reportProjectSelect = document.getElementById('full-role-coverage-project');
        const previousSelectedProjectId = reportProjectSelect.value;

        renderProjectTable(projects);

        reportProjectSelect.innerHTML = '<option value="">Select a project</option>';
        projects.forEach((project) => {
            const option = document.createElement('option');
            option.value = project.project_id;
            option.textContent = `${project.project_id} - ${project.title}`;
            reportProjectSelect.appendChild(option);
        });

        if (projects.some((project) => String(project.project_id) === previousSelectedProjectId)) {
            reportProjectSelect.value = previousSelectedProjectId;
        }

        setFeedback(
            'project-feedback',
            projects.length > 0 ? `${projects.length} project(s) loaded.` : 'No projects are available.',
            projects.length > 0 ? 'success' : 'info'
        );
    } catch (error) {
        renderProjectTable([]);
        setFeedback('project-feedback', error.message || 'Unable to load projects.', 'error');
    }
}

function highlightSelectedContentRow() {
    document.querySelectorAll('#contents-table tbody tr[data-content-id]').forEach((row) => {
        const isSelected = Number(row.dataset.contentId) === currentContentId;
        row.classList.toggle('is-selected', isSelected);
    });
}

function renderContentTable(columns, rows, includeDetailAction) {
    const thead = document.querySelector('#contents-table thead');
    const tbody = document.querySelector('#contents-table tbody');
    const headerRow = document.createElement('tr');

    columns.forEach((column) => {
        const headerCell = document.createElement('th');
        headerCell.textContent = columnLabels[column] ?? column;
        headerRow.appendChild(headerCell);
    });

    if (includeDetailAction) {
        const actionHeader = document.createElement('th');
        actionHeader.textContent = 'Actions';
        headerRow.appendChild(actionHeader);
    }

    thead.innerHTML = '';
    thead.appendChild(headerRow);

    if (!Array.isArray(rows) || rows.length === 0) {
        renderEmptyRow(
            tbody,
            columns.length + (includeDetailAction ? 1 : 0),
            currentProjectId
                ? 'No content items matched this view.'
                : 'Choose a project to load its content items.'
        );
        return;
    }

    tbody.innerHTML = '';

    rows.forEach((rowData) => {
        const row = document.createElement('tr');

        if (rowData.content_id !== undefined) {
            row.dataset.contentId = rowData.content_id;
        }

        columns.forEach((column) => {
            appendTextCell(row, rowData[column] ?? '—');
        });

        if (includeDetailAction) {
            const actionCell = document.createElement('td');
            actionCell.className = 'table-actions';

            const detailButton = document.createElement('button');
            detailButton.type = 'button';
            detailButton.className = 'view-detail-button';
            detailButton.dataset.contentId = rowData.content_id;
            detailButton.textContent = 'Open Workspace';

            actionCell.appendChild(detailButton);
            row.appendChild(actionCell);
        }

        tbody.appendChild(row);
    });

    highlightSelectedContentRow();
}

function updateProjectionOrderDisplay() {
    const orderDisplay = document.getElementById('projection-order-display');

    if (selectedProjectionColumns.length === 0) {
        orderDisplay.textContent = 'Selected order: none';
        return;
    }

    const labels = selectedProjectionColumns.map((column) => columnLabels[column] ?? column);
    orderDisplay.textContent = `Selected order: ${labels.join(' -> ')}`;
}

function clearContentTable() {
    currentProjectId = null;
    currentContentId = null;
    renderContentTable(
        ['content_id', 'title', 'content_type', 'planned_publish_date', 'current_state'],
        [],
        true
    );
    setFeedback('content-feedback', 'Select a project to load its content items.', 'info');
    updateWorkflowStatus('Start by loading projects, then open one to continue.');
}

function clearContentWorkspace() {
    currentContentId = null;

    document.getElementById('workspace-title').textContent = 'Select a content item';
    document.getElementById('workspace-subtitle').textContent = 'History, review feedback, linked assets, and publish records will appear here.';

    [
        'detail-content-id',
        'detail-project-id',
        'detail-project-title',
        'detail-project-status',
        'detail-title',
        'detail-content-type',
        'detail-planned-publish-date',
        'detail-current-state',
        'detail-project-description',
        'detail-latest-revision-at',
        'detail-latest-publish-time',
        'detail-open-comments',
        'detail-escalated-comments',
        'detail-publish-note'
    ].forEach((elementId) => setDetailValue(elementId, '—', '—'));

    [
        'metric-revision-count',
        'metric-comment-count',
        'metric-unresolved-comment-count',
        'metric-asset-count',
        'metric-publish-count'
    ].forEach((elementId) => setDetailValue(elementId, '0', '0'));

    renderEmptyRow(document.querySelector('#revisions-table tbody'), 6, 'Open a content workspace to review revision history.');
    renderEmptyRow(document.querySelector('#comments-table tbody'), 7, 'Open a content workspace to review comments.');
    renderEmptyRow(document.querySelector('#assets-table tbody'), 6, 'Open a content workspace to review linked assets.');
    renderEmptyRow(document.querySelector('#publish-records-table tbody'), 5, 'Open a content workspace to review publish history.');

    setFeedback(
        'workspace-feedback',
        'Select a content item from the Content List to load history and publishing context.',
        'info'
    );
    highlightSelectedContentRow();
    updateWorkflowStatus();
}

function renderFullRoleCoverageReport(creators) {
    const tbody = document.querySelector('#full-role-coverage-table tbody');

    if (!Array.isArray(creators) || creators.length === 0) {
        renderEmptyRow(tbody, 3, 'No creators cover every role for this project.');
        return;
    }

    tbody.innerHTML = '';

    creators.forEach((creator) => {
        const row = document.createElement('tr');
        appendTextCell(row, creator.creator_id);
        appendTextCell(row, creator.name);
        appendTextCell(row, creator.email);
        tbody.appendChild(row);
    });
}

function clearFullRoleCoverageReport() {
    renderEmptyRow(
        document.querySelector('#full-role-coverage-table tbody'),
        3,
        'Choose a project and run the report to check full role coverage.'
    );
}

function renderMostContentProjectReport(projects) {
    const tbody = document.querySelector('#most-content-project-table tbody');

    if (!Array.isArray(projects) || projects.length === 0) {
        renderEmptyRow(tbody, 3, 'No projects are available for this report.');
        return;
    }

    tbody.innerHTML = '';

    projects.forEach((project) => {
        const row = document.createElement('tr');
        appendTextCell(row, project.project_id);
        appendTextCell(row, project.title);
        appendTextCell(row, project.content_count);
        tbody.appendChild(row);
    });
}

function clearMostContentProjectReport() {
    renderEmptyRow(
        document.querySelector('#most-content-project-table tbody'),
        3,
        'Run the report to see which project has the most content.'
    );
}

async function loadContents(projectId) {
    currentProjectId = Number(projectId);
    currentContentId = null;
    setFeedback('content-feedback', `Loading content for project ${projectId}...`, 'info');
    setFeedback('projection-feedback', '', 'info');
    clearContentWorkspace();
    updateWorkflowStatus(`Loading content list for project ${projectId}...`);

    try {
        const contentPayload = await fetchJson(`/api/projects/${projectId}/content`);
        const contents = extractData(contentPayload);

        renderContentTable(
            ['content_id', 'title', 'content_type', 'planned_publish_date', 'current_state'],
            contents,
            true
        );

        setFeedback(
            'content-feedback',
            contents.length > 0
                ? `Loaded ${contents.length} content item(s) for project ${projectId}.`
                : `Project ${projectId} does not have any content items yet.`,
            contents.length > 0 ? 'success' : 'info'
        );
        updateWorkflowStatus(`Project ${projectId} loaded. Pick a content row and open its workspace.`);
        scrollToSection('content-section');
    } catch (error) {
        renderContentTable(
            ['content_id', 'title', 'content_type', 'planned_publish_date', 'current_state'],
            [],
            true
        );
        setFeedback('content-feedback', error.message || 'Unable to load content items.', 'error');
        updateWorkflowStatus(`Project ${projectId} was selected, but content could not be loaded.`);
    }
}

async function deleteProject(projectId) {
    const confirmed = window.confirm(`Delete project ${projectId}? This also removes its related content.`);

    if (!confirmed) {
        return;
    }

    setFeedback('project-feedback', `Deleting project ${projectId}...`, 'warning');

    try {
        const responsePayload = await fetchJson(`/api/projects/${projectId}`, {
            method: 'DELETE'
        });
        const successMessage = responsePayload.message || `Project ${projectId} was deleted.`;

        if (currentProjectId === Number(projectId)) {
            clearContentTable();
            clearContentWorkspace();
        }

        if (document.getElementById('full-role-coverage-project').value === String(projectId)) {
            document.getElementById('full-role-coverage-project').value = '';
            clearFullRoleCoverageReport();
        }

        clearMostContentProjectReport();
        await loadProjects();
        setFeedback('project-feedback', successMessage, 'success');
        updateWorkflowStatus();
    } catch (error) {
        setFeedback('project-feedback', error.message || 'Unable to delete the project.', 'error');
    }
}

async function runFullRoleCoverageReport() {
    const projectId = document.getElementById('full-role-coverage-project').value;

    if (!projectId) {
        setFeedback('report-feedback', 'Select a project before running the role coverage report.', 'warning');
        return;
    }

    setFeedback('report-feedback', `Running full role coverage for project ${projectId}...`, 'info');

    try {
        const responsePayload = await fetchJson(`/api/reports/projects/${projectId}/full-role-coverage`);
        const creators = extractData(responsePayload);
        renderFullRoleCoverageReport(creators);
        setFeedback(
            'report-feedback',
            creators.length > 0
                ? `Found ${creators.length} creator(s) with full role coverage for project ${projectId}.`
                : `No creator currently covers every role for project ${projectId}.`,
            creators.length > 0 ? 'success' : 'info'
        );
        updateWorkflowStatus(`Role coverage report completed for project ${projectId}.`);
        scrollToSection('report-section');
    } catch (error) {
        renderFullRoleCoverageReport([]);
        setFeedback('report-feedback', error.message || 'Unable to run the role coverage report.', 'error');
    }
}

async function runMostContentProjectReport() {
    setFeedback('report-feedback', 'Running the most-content project report...', 'info');

    try {
        const responsePayload = await fetchJson('/api/reports/projects/most-content');
        const projects = extractData(responsePayload);
        renderMostContentProjectReport(projects);
        setFeedback(
            'report-feedback',
            projects.length > 0
                ? `Found ${projects.length} project(s) tied for the highest content count.`
                : 'No projects are available for this report.',
            projects.length > 0 ? 'success' : 'info'
        );
        updateWorkflowStatus('Most-content report completed.');
        scrollToSection('report-section');
    } catch (error) {
        renderMostContentProjectReport([]);
        setFeedback('report-feedback', error.message || 'Unable to run the most-content report.', 'error');
    }
}

async function applyContentProjection() {
    if (!Number.isInteger(currentProjectId)) {
        setFeedback('projection-feedback', 'Load a project before applying a projected content view.', 'warning');
        return;
    }

    if (selectedProjectionColumns.length === 0) {
        setFeedback('projection-feedback', 'Choose at least one column to project.', 'warning');
        return;
    }

    setFeedback('projection-feedback', 'Applying projected content view...', 'info');

    try {
        const responsePayload = await fetchJson('/api/query/content-projection', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                projectId: currentProjectId,
                columns: selectedProjectionColumns
            })
        });
        const projectionResult = extractData(responsePayload);

        currentContentId = null;
        renderContentTable(projectionResult.columns, projectionResult.rows, false);
        clearContentWorkspace();
        setFeedback(
            'projection-feedback',
            'Projection applied. This table view is read-only; reload the project contents to reopen a workspace.',
            'success'
        );
        updateWorkflowStatus(`Projection applied for project ${currentProjectId}. Restore default view to reopen workspace actions.`);
    } catch (error) {
        setFeedback('projection-feedback', error.message || 'Unable to apply the selected projection.', 'error');
    }
}

async function restoreDefaultContentView() {
    if (!Number.isInteger(currentProjectId)) {
        setFeedback('projection-feedback', 'Load a project before restoring the default content view.', 'warning');
        return;
    }

    await loadContents(currentProjectId);
    setFeedback('projection-feedback', 'Restored the default content view with workspace actions.', 'success');
    updateWorkflowStatus();
}

function derivePublishNote(content, publishRecords) {
    if (!publishRecords.length) {
        if (content.planned_publish_date) {
            return `Planned for ${content.planned_publish_date}. No publish record has been logged yet.`;
        }

        return 'No publish schedule or publish record has been logged yet.';
    }

    if (content.current_state !== 'Published') {
        return `${publishRecords.length} publish record(s) exist while the content state is still ${content.current_state}.`;
    }

    return `Published ${publishRecords.length} time(s). Latest release was on ${publishRecords[0].publish_time}.`;
}

function renderRevisionHistory(revisions) {
    const tbody = document.querySelector('#revisions-table tbody');

    if (!Array.isArray(revisions) || revisions.length === 0) {
        renderEmptyRow(tbody, 6, 'No revisions have been recorded for this content yet.');
        return;
    }

    tbody.innerHTML = '';

    revisions.forEach((revision) => {
        const row = document.createElement('tr');
        appendNodeCell(row, createBadge(`Rev ${revision.rev_id}`, 'neutral'));
        appendTextCell(row, revision.created_at);
        appendTextCell(row, formatDuration(revision.duration_sec));
        appendTextCell(row, revision.summary || 'No summary provided.');
        appendTextCell(row, revision.export_path || 'No export path');
        appendTextCell(row, `${revision.comment_count} total / ${revision.open_comment_count} open`);
        tbody.appendChild(row);
    });
}

function renderComments(comments) {
    const tbody = document.querySelector('#comments-table tbody');

    if (!Array.isArray(comments) || comments.length === 0) {
        renderEmptyRow(tbody, 7, 'No review comments have been recorded for this content yet.');
        return;
    }

    tbody.innerHTML = '';

    comments.forEach((comment) => {
        const row = document.createElement('tr');
        appendTextCell(row, comment.comment_id);
        appendNodeCell(row, createBadge(`Rev ${comment.rev_id}`, 'neutral'));
        appendTextCell(row, comment.created_at);
        appendNodeCell(row, createBadge(`Severity ${comment.severity}`, getSeverityTone(comment.severity)));
        appendNodeCell(row, createBadge(comment.escalation_required ? 'Escalation Required' : 'Normal Review', comment.escalation_required ? 'warning' : 'success'));
        appendNodeCell(row, createBadge(comment.resolved_flag ? 'Resolved' : 'Open', comment.resolved_flag ? 'success' : 'danger'));
        appendTextCell(row, comment.body_text);
        tbody.appendChild(row);
    });
}

function renderAssets(assets) {
    const tbody = document.querySelector('#assets-table tbody');

    if (!Array.isArray(assets) || assets.length === 0) {
        renderEmptyRow(tbody, 6, 'No assets are linked to this content yet.');
        return;
    }

    tbody.innerHTML = '';

    assets.forEach((asset) => {
        const row = document.createElement('tr');
        appendTextCell(row, asset.asset_id);
        appendNodeCell(row, createBadge(`${asset.asset_type} .${asset.file_extension}`, 'accent'));
        appendTextCell(row, formatUsageWindow(asset.start_time, asset.end_time));
        appendTextCell(row, asset.upload_time);
        appendTextCell(row, `${asset.size_mb.toFixed(2)} MB`);
        appendTextCell(row, asset.file_path);
        tbody.appendChild(row);
    });
}

function renderPublishRecords(publishRecords) {
    const tbody = document.querySelector('#publish-records-table tbody');

    if (!Array.isArray(publishRecords) || publishRecords.length === 0) {
        renderEmptyRow(tbody, 5, 'No publish records have been logged for this content yet.');
        return;
    }

    tbody.innerHTML = '';

    publishRecords.forEach((publishRecord) => {
        const row = document.createElement('tr');
        appendTextCell(row, publishRecord.publish_id);
        appendTextCell(row, publishRecord.platform);
        appendTextCell(row, publishRecord.publish_time);
        appendNodeCell(row, createBadge(publishRecord.visibility, getVisibilityTone(publishRecord.visibility)));
        appendNodeCell(row, createLink(publishRecord.url, publishRecord.url));
        tbody.appendChild(row);
    });
}

function populateWorkspace(content, revisions, comments, assets, publishRecords) {
    document.getElementById('workspace-title').textContent = `${content.title} (#${content.content_id})`;
    document.getElementById('workspace-subtitle').textContent = `${content.project_title} • ${content.content_type} • ${content.current_state}`;

    setDetailValue('detail-content-id', content.content_id);
    setDetailValue('detail-project-id', content.project_id);
    setDetailValue('detail-project-title', content.project_title);
    setDetailValue('detail-project-status', content.project_status);
    setDetailValue('detail-title', content.title);
    setDetailValue('detail-content-type', content.content_type);
    setDetailValue('detail-planned-publish-date', content.planned_publish_date || 'Not scheduled');
    setDetailValue('detail-current-state', content.current_state);
    setDetailValue('detail-project-description', content.project_description || 'No project description was provided.');
    setDetailValue('detail-latest-revision-at', content.latest_revision_at || 'No revision yet');
    setDetailValue('detail-latest-publish-time', content.latest_publish_time || 'Not published yet');
    setDetailValue('detail-open-comments', `${content.unresolved_comment_count} open`);
    setDetailValue('detail-escalated-comments', `${content.escalated_open_comment_count} escalated`);
    setDetailValue('detail-publish-note', derivePublishNote(content, publishRecords));

    setDetailValue('metric-revision-count', String(content.revision_count));
    setDetailValue('metric-comment-count', String(content.comment_count));
    setDetailValue('metric-unresolved-comment-count', String(content.unresolved_comment_count));
    setDetailValue('metric-asset-count', String(content.asset_count));
    setDetailValue('metric-publish-count', String(content.publish_count));

    renderRevisionHistory(revisions);
    renderComments(comments);
    renderAssets(assets);
    renderPublishRecords(publishRecords);

    setFeedback('workspace-feedback', '', 'info');
}

async function loadContentWorkspace(contentId) {
    currentContentId = Number(contentId);
    highlightSelectedContentRow();
    setFeedback('workspace-feedback', `Loading workspace for content ${contentId}...`, 'info');
    updateWorkflowStatus(`Loading workspace for content ${contentId}...`);

    try {
        const [
            contentPayload,
            revisionsPayload,
            commentsPayload,
            assetsPayload,
            publishPayload
        ] = await Promise.all([
            fetchJson(`/api/content/${contentId}`),
            fetchJson(`/api/content/${contentId}/revisions`),
            fetchJson(`/api/content/${contentId}/comments`),
            fetchJson(`/api/content/${contentId}/assets`),
            fetchJson(`/api/content/${contentId}/publish-records`)
        ]);

        populateWorkspace(
            extractData(contentPayload),
            extractData(revisionsPayload),
            extractData(commentsPayload),
            extractData(assetsPayload),
            extractData(publishPayload)
        );
        updateWorkflowStatus(`Workspace loaded for content ${contentId}. You can review details and run reports.`);
        scrollToSection('workspace-section');
    } catch (error) {
        clearContentWorkspace();
        setFeedback('workspace-feedback', error.message || 'Unable to load the content workspace.', 'error');
    }
}

async function resetDemotable() {
    try {
        const responseData = await fetchJson('/initiate-demotable', {
            method: 'POST'
        });

        if (responseData.success) {
            document.getElementById('resetResultMsg').textContent = 'demotable initiated successfully!';
            fetchTableData();
        } else {
            document.getElementById('resetResultMsg').textContent = 'Error initiating demotable.';
        }
    } catch (error) {
        document.getElementById('resetResultMsg').textContent = error.message || 'Error initiating demotable.';
    }
}

async function insertDemotable(event) {
    event.preventDefault();

    const idValue = document.getElementById('insertId').value;
    const nameValue = document.getElementById('insertName').value;
    const messageElement = document.getElementById('insertResultMsg');

    try {
        const responseData = await fetchJson('/insert-demotable', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: idValue,
                name: nameValue
            })
        });

        if (responseData.success) {
            messageElement.textContent = 'Data inserted successfully!';
            fetchTableData();
        } else {
            messageElement.textContent = 'Error inserting data!';
        }
    } catch (error) {
        messageElement.textContent = error.message || 'Error inserting data!';
    }
}

async function updateNameDemotable(event) {
    event.preventDefault();

    const oldNameValue = document.getElementById('updateOldName').value;
    const newNameValue = document.getElementById('updateNewName').value;
    const messageElement = document.getElementById('updateNameResultMsg');

    try {
        const responseData = await fetchJson('/update-name-demotable', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                oldName: oldNameValue,
                newName: newNameValue
            })
        });

        if (responseData.success) {
            messageElement.textContent = 'Name updated successfully!';
            fetchTableData();
        } else {
            messageElement.textContent = 'Error updating name!';
        }
    } catch (error) {
        messageElement.textContent = error.message || 'Error updating name!';
    }
}

async function countDemotable() {
    const messageElement = document.getElementById('countResultMsg');

    try {
        const responseData = await fetchJson('/count-demotable', {
            method: 'GET'
        });

        if (responseData.success) {
            messageElement.textContent = `The number of tuples in demotable: ${responseData.count}`;
        } else {
            messageElement.textContent = 'Error counting demotable rows.';
        }
    } catch (error) {
        messageElement.textContent = error.message || 'Error counting demotable rows.';
    }
}

function fetchTableData() {
    fetchAndDisplayUsers();
}

window.onload = function() {
    checkDbConnection();
    loadProjects();
    fetchTableData();
    clearContentTable();
    clearContentWorkspace();
    clearFullRoleCoverageReport();
    clearMostContentProjectReport();
    updateProjectionOrderDisplay();
    updateWorkflowStatus('Start by loading projects, then open one to continue.');

    document.getElementById('load-projects').addEventListener('click', loadProjects);
    document.getElementById('projects-table').addEventListener('click', (event) => {
        if (event.target.classList.contains('view-contents-button')) {
            const { projectId } = event.target.dataset;
            document.getElementById('full-role-coverage-project').value = projectId;
            loadContents(projectId);
            return;
        }

        if (event.target.classList.contains('delete-project-button')) {
            const { projectId } = event.target.dataset;
            deleteProject(projectId);
        }
    });

    document.getElementById('contents-table').addEventListener('click', (event) => {
        if (!event.target.classList.contains('view-detail-button')) {
            return;
        }

        const { contentId } = event.target.dataset;
        loadContentWorkspace(contentId);
    });

    document.querySelectorAll('.projection-column').forEach((checkbox) => {
        checkbox.addEventListener('change', (event) => {
            const column = event.target.value;

            if (event.target.checked) {
                selectedProjectionColumns.push(column);
            } else {
                selectedProjectionColumns = selectedProjectionColumns.filter((item) => item !== column);
            }

            updateProjectionOrderDisplay();
        });
    });

    document.getElementById('apply-content-projection').addEventListener('click', applyContentProjection);
    document.getElementById('reset-content-view').addEventListener('click', restoreDefaultContentView);
    document.getElementById('run-full-role-coverage-report').addEventListener('click', runFullRoleCoverageReport);
    document.getElementById('run-most-content-project-report').addEventListener('click', runMostContentProjectReport);
    document.getElementById('resetDemotable').addEventListener('click', resetDemotable);
    document.getElementById('insertDemotable').addEventListener('submit', insertDemotable);
    document.getElementById('updataNameDemotable').addEventListener('submit', updateNameDemotable);
    document.getElementById('countDemotable').addEventListener('click', countDemotable);
};
