function setMessage(elementId, text, tone = 'info') {
    const element = document.getElementById(elementId);
    if (!element) {
        return;
    }

    element.textContent = text || '';
    element.className = `message ${tone}`;
}

function setConnectionPill(label, tone) {
    const pill = document.getElementById('dbStatusPill');
    if (!pill) {
        return;
    }

    pill.textContent = label;
    pill.className = `pill ${tone}`;
}

function setTupleMetric(value) {
    const metric = document.getElementById('tupleCountMetric');
    if (!metric) {
        return;
    }

    metric.textContent = value;
}

function renderEmptyTable(message = 'No rows available. Insert data to begin.') {
    const tableBody = document.querySelector('#demotable tbody');
    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `<tr class="empty-row"><td colspan="2">${message}</td></tr>`;
}

async function requestJSON(url, options = {}) {
    try {
        const response = await fetch(url, options);
        let payload = null;

        try {
            payload = await response.json();
        } catch (_error) {
            payload = null;
        }

        return {
            ok: response.ok,
            status: response.status,
            payload
        };
    } catch (_error) {
        return {
            ok: false,
            status: 0,
            payload: null
        };
    }
}

async function checkDbConnection() {
    const loadingGif = document.getElementById('loadingGif');

    setConnectionPill('Checking...', 'pending');
    if (loadingGif) {
        loadingGif.style.display = 'inline-block';
    }

    try {
        const response = await fetch('/check-db-connection', { method: 'GET' });
        const message = (await response.text()).trim().toLowerCase();

        if (message === 'connected') {
            setConnectionPill('Connected', 'connected');
        } else {
            setConnectionPill('Unavailable', 'error');
        }
    } catch (_error) {
        setConnectionPill('Request Failed', 'error');
    } finally {
        if (loadingGif) {
            loadingGif.style.display = 'none';
        }
    }
}

async function fetchAndDisplayDemotable() {
    const tableBody = document.querySelector('#demotable tbody');
    if (!tableBody) {
        return;
    }

    const { ok, payload } = await requestJSON('/demotable', { method: 'GET' });

    if (!ok || !payload || !Array.isArray(payload.data)) {
        renderEmptyTable('Unable to fetch rows from DEMOTABLE.');
        return;
    }

    const rows = payload.data;
    if (rows.length === 0) {
        renderEmptyTable('DEMOTABLE is currently empty.');
        return;
    }

    tableBody.innerHTML = '';
    rows.forEach((row) => {
        const tableRow = tableBody.insertRow();

        row.forEach((fieldValue, index) => {
            if (index > 1) {
                return;
            }

            const cell = tableRow.insertCell(index);
            cell.textContent = fieldValue;
        });
    });
}

async function resetDemotable() {
    const { ok, payload } = await requestJSON('/initiate-demotable', {
        method: 'POST'
    });

    if (ok && payload && payload.success) {
        setMessage('resetResultMsg', 'DEMOTABLE reset successfully.', 'success');
        await fetchAndDisplayDemotable();
        await countDemotable(false);
        return;
    }

    setMessage('resetResultMsg', 'Failed to reset DEMOTABLE.', 'error');
}

async function insertDemotable(event) {
    event.preventDefault();

    const idValue = document.getElementById('insertId').value;
    const nameValue = document.getElementById('insertName').value.trim();

    if (!idValue || !nameValue) {
        setMessage('insertResultMsg', 'ID and Name are required.', 'error');
        return;
    }

    const { ok, payload } = await requestJSON('/insert-demotable', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: idValue,
            name: nameValue
        })
    });

    if (ok && payload && payload.success) {
        setMessage('insertResultMsg', 'Row inserted successfully.', 'success');
        event.target.reset();
        await fetchAndDisplayDemotable();
        await countDemotable(false);
        return;
    }

    setMessage('insertResultMsg', 'Insert failed. Check duplicate ID or invalid data.', 'error');
}

async function updateNameDemotable(event) {
    event.preventDefault();

    const oldName = document.getElementById('updateOldName').value.trim();
    const newName = document.getElementById('updateNewName').value.trim();

    if (!oldName || !newName) {
        setMessage('updateNameResultMsg', 'Old Name and New Name are required.', 'error');
        return;
    }

    const { ok, payload } = await requestJSON('/update-name-demotable', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            oldName,
            newName
        })
    });

    if (ok && payload && payload.success) {
        setMessage('updateNameResultMsg', 'Name updated successfully.', 'success');
        event.target.reset();
        await fetchAndDisplayDemotable();
        await countDemotable(false);
        return;
    }

    setMessage('updateNameResultMsg', 'Update failed. Confirm the old name exists.', 'error');
}

async function countDemotable(showMessage = true) {
    const { ok, payload } = await requestJSON('/count-demotable', {
        method: 'GET'
    });

    if (ok && payload && payload.success) {
        const tupleCount = payload.count;
        setTupleMetric(tupleCount);
        if (showMessage) {
            setMessage('countResultMsg', `Row count synced: ${tupleCount}`, 'success');
        }
        return;
    }

    setTupleMetric('--');
    if (showMessage) {
        setMessage('countResultMsg', 'Unable to count tuples right now.', 'error');
    }
}

function bindEvents() {
    document.getElementById('refreshConnectionBtn').addEventListener('click', checkDbConnection);
    document.getElementById('refreshTableBtn').addEventListener('click', fetchAndDisplayDemotable);
    document.getElementById('resetDemotable').addEventListener('click', resetDemotable);
    document.getElementById('insertDemotable').addEventListener('submit', insertDemotable);
    document.getElementById('updateNameDemotable').addEventListener('submit', updateNameDemotable);
    document.getElementById('countDemotable').addEventListener('click', () => countDemotable(true));
}

async function initializePage() {
    renderEmptyTable('Loading rows...');
    bindEvents();

    await checkDbConnection();
    await fetchAndDisplayDemotable();
    await countDemotable(false);
}

window.addEventListener('DOMContentLoaded', initializePage);
