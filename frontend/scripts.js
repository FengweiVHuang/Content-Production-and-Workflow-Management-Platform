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
let currentTaskViewMode = 'selection';

const PROJECT_STATUS_OPTIONS = ['Planning', 'Active', 'Completed', 'Archived'];
const CONTENT_TYPE_OPTIONS = ['Video', 'Image', 'Audio', 'Document'];
const CONTENT_STATE_OPTIONS = ['Draft', 'Review', 'Scheduled', 'Published', 'Archived'];
const TASK_STATUS_OPTIONS = ['Not Started', 'Drafting', 'Review', 'Scheduled', 'Completed'];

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
        stepLabel.textContent = `Project ${currentProjectId} is active. You can run task operations now or open a content item for workspace details.`;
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

function getTrimmedValue(elementId) {
    const element = document.getElementById(elementId);

    if (!element) {
        return '';
    }

    return String(element.value || '').trim();
}

function getPositiveIntegerOrNull(elementId) {
    const rawValue = getTrimmedValue(elementId);

    if (!rawValue) {
        return null;
    }

    const value = Number(rawValue);

    if (!Number.isInteger(value) || value <= 0) {
        return null;
    }

    return value;
}

function isAllowedOption(value, allowedOptions) {
    return allowedOptions.includes(value);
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

async function createProject(event) {
    event.preventDefault();
    const projectId = getPositiveIntegerOrNull('create-project-id');
    const title = getTrimmedValue('create-project-title');
    const startDate = getTrimmedValue('create-project-start-date');
    const status = getTrimmedValue('create-project-status');
    const description = getTrimmedValue('create-project-description');

    if (!projectId || !title || !startDate || !status) {
        setFeedback('project-create-feedback', 'Project ID, title, start date, and status are required.', 'warning');
        return;
    }

    if (!isAllowedOption(status, PROJECT_STATUS_OPTIONS)) {
        setFeedback('project-create-feedback', 'Status must be one of: Planning, Active, Completed, Archived.', 'warning');
        return;
    }

    setFeedback('project-create-feedback', `Creating project ${projectId}...`, 'info');

    try {
        const responsePayload = await fetchJson('/api/projects', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                project_id: projectId,
                title,
                start_date: startDate,
                status,
                description: description || null
            })
        });

        document.getElementById('create-project-form').reset();
        await loadProjects();
        setFeedback(
            'project-create-feedback',
            responsePayload.message || `Project ${projectId} was created.`,
            'success'
        );
        setFeedback('project-feedback', `Project ${projectId} is now available in the browser.`, 'success');
    } catch (error) {
        setFeedback('project-create-feedback', error.message || 'Unable to create project.', 'error');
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

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'ghost-button delete-content-button';
            deleteButton.dataset.contentId = rowData.content_id;
            deleteButton.textContent = 'Delete Content';

            actionCell.appendChild(detailButton);
            actionCell.appendChild(deleteButton);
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
    const contentProjectInput = document.getElementById('create-content-project-id');
    if (contentProjectInput) {
        contentProjectInput.value = '';
    }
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

function renderTasksPerCreatorReport(rows) {
    const tbody = document.querySelector('#tasks-per-creator-table tbody');

    if (!Array.isArray(rows) || rows.length === 0) {
        renderEmptyRow(tbody, 3, 'No creator task counts were returned.');
        return;
    }

    tbody.innerHTML = '';

    rows.forEach((rowData) => {
        const row = document.createElement('tr');
        appendTextCell(row, rowData.creator_id);
        appendTextCell(row, rowData.name);
        appendTextCell(row, rowData.task_count);
        tbody.appendChild(row);
    });
}

function clearTasksPerCreatorReport() {
    renderEmptyRow(
        document.querySelector('#tasks-per-creator-table tbody'),
        3,
        'Run the report to see task counts per creator.'
    );
}

function renderCreatorsWithMinTasksReport(rows) {
    const tbody = document.querySelector('#creators-min-tasks-table tbody');

    if (!Array.isArray(rows) || rows.length === 0) {
        renderEmptyRow(tbody, 3, 'No creators matched the threshold.');
        return;
    }

    tbody.innerHTML = '';

    rows.forEach((rowData) => {
        const row = document.createElement('tr');
        appendTextCell(row, rowData.creator_id);
        appendTextCell(row, rowData.name);
        appendTextCell(row, rowData.task_count);
        tbody.appendChild(row);
    });
}

function clearCreatorsWithMinTasksReport() {
    renderEmptyRow(
        document.querySelector('#creators-min-tasks-table tbody'),
        3,
        'Set a minimum count and run the report.'
    );
}

function renderTaskTable(tasks, isJoinedView) {
    const tableHead = document.querySelector('#tasks-table thead');
    const tableBody = document.querySelector('#tasks-table tbody');
    const headerRow = document.createElement('tr');
    const columns = isJoinedView
        ? [
            ['task_id', 'Task ID'],
            ['task_name', 'Task Name'],
            ['priority', 'Priority'],
            ['due_date', 'Due Date'],
            ['task_status', 'Task Status'],
            ['status_rank', 'Status Rank'],
            ['content_id', 'Content ID'],
            ['content_title', 'Content Title'],
            ['content_type', 'Content Type'],
            ['project_id', 'Project ID'],
            ['project_title', 'Project Title'],
            ['creator_id', 'Creator ID'],
            ['creator_name', 'Creator Name'],
            ['creator_email', 'Creator Email']
        ]
        : [
            ['task_id', 'Task ID'],
            ['content_id', 'Content ID'],
            ['creator_id', 'Creator ID'],
            ['task_name', 'Task Name'],
            ['priority', 'Priority'],
            ['due_date', 'Due Date'],
            ['task_status', 'Task Status'],
            ['status_rank', 'Status Rank']
        ];

    columns.forEach(([, label]) => {
        const headerCell = document.createElement('th');
        headerCell.textContent = label;
        headerRow.appendChild(headerCell);
    });

    const actionHeader = document.createElement('th');
    actionHeader.textContent = 'Actions';
    headerRow.appendChild(actionHeader);

    tableHead.innerHTML = '';
    tableHead.appendChild(headerRow);

    if (!Array.isArray(tasks) || tasks.length === 0) {
        renderEmptyRow(tableBody, columns.length + 1, 'No tasks matched the current filters.');
        return;
    }

    tableBody.innerHTML = '';

    tasks.forEach((task) => {
        const row = document.createElement('tr');

        columns.forEach(([key]) => {
            appendTextCell(row, task[key]);
        });

        const actionCell = document.createElement('td');
        actionCell.className = 'table-actions';

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'ghost-button delete-task-button';
        deleteButton.dataset.taskId = task.task_id;
        deleteButton.textContent = 'Delete Task';

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        tableBody.appendChild(row);
    });
}

function clearTaskTable() {
    renderTaskTable([], false);
}

function collectTaskFilters() {
    const params = new URLSearchParams();
    const contentId = getTrimmedValue('task-filter-content-id');
    const creatorId = getTrimmedValue('task-filter-creator-id');
    const taskStatus = getTrimmedValue('task-filter-status');
    const priority = getTrimmedValue('task-filter-priority');
    const dueBefore = getTrimmedValue('task-filter-due-before');
    const logic = getTrimmedValue('task-filter-logic') || 'and';

    if (contentId) {
        params.set('contentId', contentId);
    }

    if (creatorId) {
        params.set('creatorId', creatorId);
    }

    if (taskStatus) {
        params.set('taskStatus', taskStatus);
    }

    if (priority) {
        params.set('priority', priority);
    }

    if (dueBefore) {
        params.set('dueBefore', dueBefore);
    }

    params.set('logic', logic);

    return params;
}

function clearTaskFilters() {
    [
        'task-filter-content-id',
        'task-filter-creator-id',
        'task-filter-status',
        'task-filter-priority',
        'task-filter-due-before'
    ].forEach((id) => {
        const element = document.getElementById(id);
        if (element) {
            element.value = '';
        }
    });
    document.getElementById('task-filter-logic').value = 'and';
}

async function loadContents(projectId) {
    currentProjectId = Number(projectId);
    currentContentId = null;
    document.getElementById('create-content-project-id').value = String(projectId);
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

async function createContent(event) {
    event.preventDefault();
    const contentId = getPositiveIntegerOrNull('create-content-id');
    const projectId = getPositiveIntegerOrNull('create-content-project-id');
    const title = getTrimmedValue('create-content-title');
    const contentType = getTrimmedValue('create-content-type');
    const currentState = getTrimmedValue('create-content-state');
    const plannedPublishDate = getTrimmedValue('create-content-date');

    if (!contentId || !projectId || !title || !contentType || !currentState) {
        setFeedback(
            'content-create-feedback',
            'Content ID, project ID, title, type, and current state are required.',
            'warning'
        );
        return;
    }

    if (!isAllowedOption(contentType, CONTENT_TYPE_OPTIONS)) {
        setFeedback('content-create-feedback', 'Content Type must be one of: Video, Image, Audio, Document.', 'warning');
        return;
    }

    if (!isAllowedOption(currentState, CONTENT_STATE_OPTIONS)) {
        setFeedback('content-create-feedback', 'Current State must be one of: Draft, Review, Scheduled, Published, Archived.', 'warning');
        return;
    }

    setFeedback('content-create-feedback', `Creating content ${contentId}...`, 'info');

    try {
        const responsePayload = await fetchJson('/api/content', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                content_id: contentId,
                project_id: projectId,
                title,
                content_type: contentType,
                current_state: currentState,
                planned_publish_date: plannedPublishDate || null
            })
        });

        document.getElementById('create-content-form').reset();
        document.getElementById('create-content-project-id').value = String(projectId);
        setFeedback(
            'content-create-feedback',
            responsePayload.message || `Content ${contentId} was created.`,
            'success'
        );

        if (currentProjectId === projectId) {
            await loadContents(projectId);
        } else {
            await loadProjects();
        }
    } catch (error) {
        setFeedback('content-create-feedback', error.message || 'Unable to create content.', 'error');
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

async function deleteContent(contentId) {
    const confirmed = window.confirm(`Delete content ${contentId}? Related task/revision/comment/publish rows may be removed by cascade.`);

    if (!confirmed) {
        return;
    }

    setFeedback('content-feedback', `Deleting content ${contentId}...`, 'warning');

    try {
        const responsePayload = await fetchJson(`/api/content/${contentId}`, {
            method: 'DELETE'
        });

        if (currentContentId === Number(contentId)) {
            clearContentWorkspace();
        }

        if (Number.isInteger(currentProjectId)) {
            await loadContents(currentProjectId);
        } else {
            await loadProjects();
        }

        setFeedback(
            'content-feedback',
            responsePayload.message || `Content ${contentId} was deleted.`,
            'success'
        );
    } catch (error) {
        setFeedback('content-feedback', error.message || 'Unable to delete content.', 'error');
    }
}

async function runTaskQuery(mode = 'selection') {
    const isJoinedView = mode === 'joined';
    const endpoint = isJoinedView ? '/api/tasks/joined' : '/api/tasks';
    const params = collectTaskFilters();
    const queryString = params.toString();
    const target = queryString ? `${endpoint}?${queryString}` : endpoint;
    const taskStatusFilter = getTrimmedValue('task-filter-status');

    if (taskStatusFilter && !isAllowedOption(taskStatusFilter, TASK_STATUS_OPTIONS)) {
        setFeedback('task-feedback', 'Task Status filter is invalid.', 'warning');
        return;
    }

    currentTaskViewMode = isJoinedView ? 'joined' : 'selection';
    document.getElementById('task-view-mode').textContent = `View mode: ${isJoinedView ? 'Joined' : 'Selection'}`;
    setFeedback('task-feedback', `Loading ${isJoinedView ? 'joined' : 'selection'} tasks...`, 'info');

    try {
        const responsePayload = await fetchJson(target);
        const tasks = extractData(responsePayload);
        renderTaskTable(tasks, isJoinedView);
        setFeedback(
            'task-feedback',
            tasks.length > 0 ? `Loaded ${tasks.length} task row(s).` : 'No tasks matched the current filters.',
            tasks.length > 0 ? 'success' : 'info'
        );
        scrollToSection('task-section');
    } catch (error) {
        renderTaskTable([], isJoinedView);
        setFeedback('task-feedback', error.message || 'Unable to load tasks.', 'error');
    }
}

async function createTask(event) {
    event.preventDefault();

    const taskId = getPositiveIntegerOrNull('task-create-id');
    const contentId = getPositiveIntegerOrNull('task-create-content-id');
    const creatorId = getPositiveIntegerOrNull('task-create-creator-id');
    const taskName = getTrimmedValue('task-create-name');
    const priority = getPositiveIntegerOrNull('task-create-priority');
    const taskStatus = getTrimmedValue('task-create-status');
    const dueDate = getTrimmedValue('task-create-due-date');

    if (!taskId || !contentId || !creatorId || !taskName || !priority || !taskStatus) {
        setFeedback('task-feedback', 'Task ID, content ID, creator ID, task name, priority, and status are required.', 'warning');
        return;
    }

    if (!isAllowedOption(taskStatus, TASK_STATUS_OPTIONS)) {
        setFeedback('task-feedback', 'Task Status must be one of: Not Started, Drafting, Review, Scheduled, Completed.', 'warning');
        return;
    }

    setFeedback('task-feedback', `Creating task ${taskId}...`, 'info');

    try {
        const responsePayload = await fetchJson('/api/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                task_id: taskId,
                content_id: contentId,
                creator_id: creatorId,
                task_name: taskName,
                priority,
                task_status: taskStatus,
                due_date: dueDate || null
            })
        });

        document.getElementById('create-task-form').reset();
        setFeedback('task-feedback', responsePayload.message || `Task ${taskId} was created.`, 'success');
        await runTaskQuery(currentTaskViewMode);
    } catch (error) {
        setFeedback('task-feedback', error.message || 'Unable to create task.', 'error');
    }
}

async function patchTask(event) {
    event.preventDefault();

    const taskId = getPositiveIntegerOrNull('task-patch-id');
    if (!taskId) {
        setFeedback('task-feedback', 'Task ID is required for patch requests.', 'warning');
        return;
    }

    const payload = {};
    const creatorId = getTrimmedValue('task-patch-creator-id');
    const taskName = getTrimmedValue('task-patch-name');
    const priority = getTrimmedValue('task-patch-priority');
    const taskStatus = getTrimmedValue('task-patch-status');
    const dueDate = getTrimmedValue('task-patch-due-date');

    if (creatorId) {
        const creatorNumeric = Number(creatorId);
        if (!Number.isInteger(creatorNumeric) || creatorNumeric <= 0) {
            setFeedback('task-feedback', 'Creator ID must be a positive whole number.', 'warning');
            return;
        }
        payload.creator_id = creatorNumeric;
    }

    if (taskName) {
        payload.task_name = taskName;
    }

    if (priority) {
        const priorityNumeric = Number(priority);
        if (!Number.isInteger(priorityNumeric) || priorityNumeric <= 0) {
            setFeedback('task-feedback', 'Priority must be a positive whole number.', 'warning');
            return;
        }
        payload.priority = priorityNumeric;
    }

    if (taskStatus) {
        if (!isAllowedOption(taskStatus, TASK_STATUS_OPTIONS)) {
            setFeedback('task-feedback', 'Task Status must be one of: Not Started, Drafting, Review, Scheduled, Completed.', 'warning');
            return;
        }
        payload.task_status = taskStatus;
    }

    if (dueDate) {
        payload.due_date = dueDate;
    }

    if (Object.keys(payload).length === 0) {
        setFeedback('task-feedback', 'Provide at least one patch field before submitting.', 'warning');
        return;
    }

    setFeedback('task-feedback', `Patching task ${taskId}...`, 'info');

    try {
        const responsePayload = await fetchJson(`/api/tasks/${taskId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        document.getElementById('patch-task-form').reset();
        setFeedback('task-feedback', responsePayload.message || `Task ${taskId} was updated.`, 'success');
        await runTaskQuery(currentTaskViewMode);
    } catch (error) {
        setFeedback('task-feedback', error.message || 'Unable to patch task.', 'error');
    }
}

async function deleteTask(taskId) {
    if (!taskId) {
        setFeedback('task-feedback', 'Provide a task ID to delete.', 'warning');
        return;
    }

    const confirmed = window.confirm(`Delete task ${taskId}?`);
    if (!confirmed) {
        return;
    }

    setFeedback('task-feedback', `Deleting task ${taskId}...`, 'warning');

    try {
        const responsePayload = await fetchJson(`/api/tasks/${taskId}`, {
            method: 'DELETE'
        });

        document.getElementById('task-delete-id').value = '';
        setFeedback('task-feedback', responsePayload.message || `Task ${taskId} was deleted.`, 'success');
        await runTaskQuery(currentTaskViewMode);
    } catch (error) {
        setFeedback('task-feedback', error.message || 'Unable to delete task.', 'error');
    }
}

async function runTasksPerCreatorReport() {
    setFeedback('report-feedback', 'Running tasks-per-creator report...', 'info');

    try {
        const responsePayload = await fetchJson('/api/reports/tasks-per-creator');
        const rows = extractData(responsePayload);
        renderTasksPerCreatorReport(rows);
        setFeedback(
            'report-feedback',
            rows.length > 0 ? `Loaded ${rows.length} creator row(s).` : 'No rows returned for tasks-per-creator.',
            rows.length > 0 ? 'success' : 'info'
        );
        scrollToSection('report-section');
    } catch (error) {
        renderTasksPerCreatorReport([]);
        setFeedback('report-feedback', error.message || 'Unable to run tasks-per-creator report.', 'error');
    }
}

async function runCreatorsWithMinTasksReport() {
    const minCount = getPositiveIntegerOrNull('creator-min-task-count');

    if (!minCount) {
        setFeedback('report-feedback', 'Min Count must be a positive whole number.', 'warning');
        return;
    }

    setFeedback('report-feedback', `Running creators-with-min-tasks report for minCount=${minCount}...`, 'info');

    try {
        const responsePayload = await fetchJson(`/api/reports/creators-with-min-tasks?minCount=${minCount}`);
        const rows = extractData(responsePayload);
        renderCreatorsWithMinTasksReport(rows);
        setFeedback(
            'report-feedback',
            rows.length > 0
                ? `Loaded ${rows.length} creator row(s) with at least ${minCount} tasks.`
                : `No creators currently have at least ${minCount} tasks.`,
            rows.length > 0 ? 'success' : 'info'
        );
        scrollToSection('report-section');
    } catch (error) {
        renderCreatorsWithMinTasksReport([]);
        setFeedback('report-feedback', error.message || 'Unable to run creators-with-min-tasks report.', 'error');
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
    clearTaskFilters();
    clearTaskTable();
    clearFullRoleCoverageReport();
    clearMostContentProjectReport();
    clearTasksPerCreatorReport();
    clearCreatorsWithMinTasksReport();
    updateProjectionOrderDisplay();
    updateWorkflowStatus('Start by loading projects, then open one to continue.');
    runTaskQuery('selection');

    document.getElementById('load-projects').addEventListener('click', loadProjects);
    document.getElementById('create-project-form').addEventListener('submit', createProject);
    document.getElementById('create-content-form').addEventListener('submit', createContent);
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
        if (event.target.classList.contains('view-detail-button')) {
            const { contentId } = event.target.dataset;
            loadContentWorkspace(contentId);
            return;
        }

        if (event.target.classList.contains('delete-content-button')) {
            const { contentId } = event.target.dataset;
            deleteContent(contentId);
        }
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
    document.getElementById('create-task-form').addEventListener('submit', createTask);
    document.getElementById('patch-task-form').addEventListener('submit', patchTask);
    document.getElementById('run-task-selection').addEventListener('click', () => runTaskQuery('selection'));
    document.getElementById('run-task-joined').addEventListener('click', () => runTaskQuery('joined'));
    document.getElementById('refresh-task-list').addEventListener('click', () => runTaskQuery(currentTaskViewMode));
    document.getElementById('clear-task-filters').addEventListener('click', () => {
        clearTaskFilters();
        runTaskQuery(currentTaskViewMode);
    });
    document.getElementById('delete-task-button').addEventListener('click', () => {
        const taskId = getTrimmedValue('task-delete-id');
        deleteTask(taskId);
    });
    document.getElementById('tasks-table').addEventListener('click', (event) => {
        if (!event.target.classList.contains('delete-task-button')) {
            return;
        }

        const { taskId } = event.target.dataset;
        deleteTask(taskId);
    });

    document.getElementById('run-full-role-coverage-report').addEventListener('click', runFullRoleCoverageReport);
    document.getElementById('run-most-content-project-report').addEventListener('click', runMostContentProjectReport);
    document.getElementById('run-tasks-per-creator-report').addEventListener('click', runTasksPerCreatorReport);
    document.getElementById('run-creators-min-tasks-report').addEventListener('click', runCreatorsWithMinTasksReport);
    document.getElementById('resetDemotable').addEventListener('click', resetDemotable);
    document.getElementById('insertDemotable').addEventListener('submit', insertDemotable);
    document.getElementById('updataNameDemotable').addEventListener('submit', updateNameDemotable);
    document.getElementById('countDemotable').addEventListener('click', countDemotable);
};
