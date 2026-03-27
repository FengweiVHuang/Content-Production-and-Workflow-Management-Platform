/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */

const columnLabels = {
    content_id: 'Content ID',
    project_id: 'Project ID',
    title: 'Title',
    content_type: 'Content Type',
    planned_publish_date: 'Planned Publish Date',
    current_state: 'Current State'
};

let currentProjectId = null;
let selectedProjectionColumns = [];

// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('/check-db-connection', {
        method: "GET"
    });

    // Hide the loading GIF once the response is received.
    loadingGifElem.style.display = 'none';
    // Display the statusElem's text in the placeholder.
    statusElem.style.display = 'inline';

    response.text()
    .then((text) => {
        statusElem.textContent = text;
    })
    .catch((error) => {
        statusElem.textContent = 'connection timed out';  // Adjust error handling if required.
    });
}

// Fetches data from the demotable and displays it.
async function fetchAndDisplayUsers() {
    const tableElement = document.getElementById('demotable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/demotable', {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.data;

    // Always clear old, already fetched data before new fetching process.
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    demotableContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

async function loadProjects() {
    try {
        const response = await fetch('/api/projects');
        const projects = await response.json();
        const reportProjectSelect = document.getElementById('full-role-coverage-project');
        const previousSelectedProjectId = reportProjectSelect.value;

        const tbody = document.querySelector('#projects-table tbody');
        tbody.innerHTML = '';

        for (const project of projects) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${project.project_id}</td>
                <td>${project.title}</td>
                <td>${project.start_date}</td>
                <td>${project.status}</td>
                <td>
                    <button class="view-contents-button" data-project-id="${project.project_id}">View Contents</button>
                    <button class="delete-project-button" data-project-id="${project.project_id}">Delete Project</button>
                </td>
            `;
            tbody.appendChild(row);
        }

        reportProjectSelect.innerHTML = '<option value="">Select a project</option>';
        for (const project of projects) {
            const option = document.createElement('option');
            option.value = project.project_id;
            option.textContent = `${project.project_id} - ${project.title}`;
            reportProjectSelect.appendChild(option);
        }

        if (projects.some((project) => String(project.project_id) === previousSelectedProjectId)) {
            reportProjectSelect.value = previousSelectedProjectId;
        }
    } catch (err) {
        console.error('Failed to load projects:', err);
    }
}

function renderContentTable(columns, rows, includeDetailAction) {
    const thead = document.querySelector('#contents-table thead');
    const tbody = document.querySelector('#contents-table tbody');

    const headerCells = columns
        .map((column) => `<th>${columnLabels[column] ?? column}</th>`)
        .join('');

    thead.innerHTML = `
        <tr>
            ${headerCells}
            ${includeDetailAction ? '<th>Actions</th>' : ''}
        </tr>
    `;

    tbody.innerHTML = '';

    for (const rowData of rows) {
        const cells = columns
            .map((column) => `<td>${rowData[column] ?? ''}</td>`)
            .join('');

        const detailButtonCell = includeDetailAction
            ? `<td><button class="view-detail-button" data-content-id="${rowData.content_id}">View Detail</button></td>`
            : '';

        const row = document.createElement('tr');
        row.innerHTML = `${cells}${detailButtonCell}`;
        tbody.appendChild(row);
    }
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
    renderContentTable(
        ['content_id', 'title', 'content_type', 'planned_publish_date', 'current_state'],
        [],
        true
    );
}

function clearContentDetail() {
    document.getElementById('detail-content-id').textContent = '';
    document.getElementById('detail-project-id').textContent = '';
    document.getElementById('detail-title').textContent = '';
    document.getElementById('detail-content-type').textContent = '';
    document.getElementById('detail-planned-publish-date').textContent = '';
    document.getElementById('detail-current-state').textContent = '';
}

function clearFullRoleCoverageReport() {
    const tbody = document.querySelector('#full-role-coverage-table tbody');
    tbody.innerHTML = '';
}

function renderFullRoleCoverageReport(creators) {
    const tbody = document.querySelector('#full-role-coverage-table tbody');
    tbody.innerHTML = '';

    for (const creator of creators) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${creator.creator_id}</td>
            <td>${creator.name}</td>
            <td>${creator.email}</td>
        `;
        tbody.appendChild(row);
    }
}

function clearMostContentProjectReport() {
    const tbody = document.querySelector('#most-content-project-table tbody');
    tbody.innerHTML = '';
}

function renderMostContentProjectReport(projects) {
    const tbody = document.querySelector('#most-content-project-table tbody');
    tbody.innerHTML = '';

    for (const project of projects) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${project.project_id}</td>
            <td>${project.title}</td>
            <td>${project.content_count}</td>
        `;
        tbody.appendChild(row);
    }
}

async function loadContents(projectId) {
    try {
        currentProjectId = Number(projectId);
        const response = await fetch(`/api/projects/${projectId}/contents`);
        const contents = await response.json();
        renderContentTable(
            ['content_id', 'title', 'content_type', 'planned_publish_date', 'current_state'],
            contents,
            true
        );
    } catch (err) {
        console.error('Failed to load contents:', err);
    }
}

async function deleteProject(projectId) {
    const confirmed = window.confirm('Are you sure you want to delete this project?');

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/projects/${projectId}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Failed to delete project.');
        }

        if (currentProjectId === Number(projectId)) {
            clearContentTable();
            clearContentDetail();
        }

        if (document.getElementById('full-role-coverage-project').value === String(projectId)) {
            document.getElementById('full-role-coverage-project').value = '';
            clearFullRoleCoverageReport();
        }

        clearMostContentProjectReport();
        await loadProjects();
    } catch (err) {
        console.error('Failed to delete project:', err);
    }
}

async function runFullRoleCoverageReport() {
    const projectId = document.getElementById('full-role-coverage-project').value;

    if (!projectId) {
        alert('Please select a project first.');
        return;
    }

    try {
        const response = await fetch(`/api/reports/projects/${projectId}/full-role-coverage`);
        const creators = await response.json();

        if (!response.ok) {
            throw new Error(creators.error || 'Failed to run full role coverage report.');
        }

        renderFullRoleCoverageReport(creators);
    } catch (err) {
        console.error('Failed to run full role coverage report:', err);
    }
}

async function runMostContentProjectReport() {
    try {
        const response = await fetch('/api/reports/projects/most-content');
        const projects = await response.json();

        if (!response.ok) {
            throw new Error('Failed to run most content project report.');
        }

        renderMostContentProjectReport(projects);
    } catch (err) {
        console.error('Failed to run most content project report:', err);
    }
}

async function applyContentProjection() {
    if (!Number.isInteger(currentProjectId)) {
        alert('Please load a project\'s contents first.');
        return;
    }

    if (selectedProjectionColumns.length === 0) {
        alert('Please select at least one column.');
        return;
    }

    try {
        const response = await fetch('/api/contents/projection', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                projectId: currentProjectId,
                columns: selectedProjectionColumns
            })
        });

        const projectionResult = await response.json();

        if (!response.ok) {
            throw new Error(projectionResult.error || 'Failed to apply projection.');
        }

        renderContentTable(projectionResult.columns, projectionResult.rows, false);
    } catch (err) {
        console.error('Failed to apply content projection:', err);
    }
}

async function loadContentDetail(contentId) {
    try {
        const response = await fetch(`/api/contents/${contentId}`);
        const content = await response.json();

        document.getElementById('detail-content-id').textContent = content.content_id ?? '';
        document.getElementById('detail-project-id').textContent = content.project_id ?? '';
        document.getElementById('detail-title').textContent = content.title ?? '';
        document.getElementById('detail-content-type').textContent = content.content_type ?? '';
        document.getElementById('detail-planned-publish-date').textContent = content.planned_publish_date ?? '';
        document.getElementById('detail-current-state').textContent = content.current_state ?? '';
    } catch (err) {
        console.error('Failed to load content detail:', err);
    }
}

// This function resets or initializes the demotable.
async function resetDemotable() {
    const response = await fetch("/initiate-demotable", {
        method: 'POST'
    });
    const responseData = await response.json();

    if (responseData.success) {
        const messageElement = document.getElementById('resetResultMsg');
        messageElement.textContent = "demotable initiated successfully!";
        fetchTableData();
    } else {
        alert("Error initiating table!");
    }
}

// Inserts new records into the demotable.
async function insertDemotable(event) {
    event.preventDefault();

    const idValue = document.getElementById('insertId').value;
    const nameValue = document.getElementById('insertName').value;

    const response = await fetch('/insert-demotable', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: idValue,
            name: nameValue
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('insertResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Data inserted successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error inserting data!";
    }
}

// Updates names in the demotable.
async function updateNameDemotable(event) {
    event.preventDefault();

    const oldNameValue = document.getElementById('updateOldName').value;
    const newNameValue = document.getElementById('updateNewName').value;

    const response = await fetch('/update-name-demotable', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            oldName: oldNameValue,
            newName: newNameValue
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('updateNameResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Name updated successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error updating name!";
    }
}

// Counts rows in the demotable.
// Modify the function accordingly if using different aggregate functions or procedures.
async function countDemotable() {
    const response = await fetch("/count-demotable", {
        method: 'GET'
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('countResultMsg');

    if (responseData.success) {
        const tupleCount = responseData.count;
        messageElement.textContent = `The number of tuples in demotable: ${tupleCount}`;
    } else {
        alert("Error in count demotable!");
    }
}


// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = function() {
    checkDbConnection();
    loadProjects();
    fetchTableData();
    clearContentTable();
    clearContentDetail();
    clearFullRoleCoverageReport();
    clearMostContentProjectReport();
    updateProjectionOrderDisplay();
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
        loadContentDetail(contentId);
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
    document.getElementById('run-full-role-coverage-report').addEventListener('click', runFullRoleCoverageReport);
    document.getElementById('run-most-content-project-report').addEventListener('click', runMostContentProjectReport);
    document.getElementById("resetDemotable").addEventListener("click", resetDemotable);
    document.getElementById("insertDemotable").addEventListener("submit", insertDemotable);
    document.getElementById("updataNameDemotable").addEventListener("submit", updateNameDemotable);
    document.getElementById("countDemotable").addEventListener("click", countDemotable);
};

// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
function fetchTableData() {
    fetchAndDisplayUsers();
}
