#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:${PORT:-65534}}"
PROJECT_ID="${PROJECT_ID:-9901}"
CONTENT_ID="${CONTENT_ID:-9901}"
TASK_ID="${TASK_ID:-9901}"
CASCADE_CONTENT_ID="$((CONTENT_ID + 1))"
CASCADE_TASK_ID="$((TASK_ID + 1))"

PASS_COUNT=0
FAIL_COUNT=0
RESP_BODY=''
RESP_CODE=''

cleanup() {
    curl -sS -X DELETE "${BASE_URL}/api/projects/${PROJECT_ID}" > /dev/null || true
}
trap cleanup EXIT

log_pass() {
    PASS_COUNT=$((PASS_COUNT + 1))
    printf '[PASS] %s\n' "$1"
}

log_fail() {
    FAIL_COUNT=$((FAIL_COUNT + 1))
    printf '[FAIL] %s\n' "$1"
    printf '  status=%s\n' "$RESP_CODE"
    printf '  body=%s\n' "$RESP_BODY"
}

request_api() {
    local method="$1"
    local path="$2"
    local body="${3:-}"
    local response

    if [[ -n "$body" ]]; then
        response=$(curl -sS -X "$method" "${BASE_URL}${path}" \
            -H 'Content-Type: application/json' \
            -d "$body" \
            -w $'\n%{http_code}')
    else
        response=$(curl -sS -X "$method" "${BASE_URL}${path}" -w $'\n%{http_code}')
    fi

    RESP_CODE="${response##*$'\n'}"
    RESP_BODY="${response%$'\n'*}"
}

assert_success_json() {
    local name="$1"
    local method="$2"
    local path="$3"
    local body="${4:-}"

    request_api "$method" "$path" "$body"

    if [[ "$RESP_CODE" =~ ^2[0-9][0-9]$ ]] && [[ "$RESP_BODY" == *'"success":true'* ]]; then
        log_pass "$name"
        return
    fi

    log_fail "$name"
}

assert_failure_json() {
    local name="$1"
    local method="$2"
    local path="$3"
    local expected_code="$4"
    local body="${5:-}"

    request_api "$method" "$path" "$body"

    if [[ "$RESP_CODE" == "$expected_code" ]] && [[ "$RESP_BODY" == *'"success":false'* ]]; then
        log_pass "$name"
        return
    fi

    log_fail "$name"
}

printf 'Running smoke checks against %s\n' "$BASE_URL"

# Health check
health_response=$(curl -sS "${BASE_URL}/check-db-connection" || true)
if [[ "$health_response" == *"connected"* ]]; then
    log_pass 'Health check (DB connection)'
else
    RESP_BODY="$health_response"
    RESP_CODE='n/a'
    log_fail 'Health check (DB connection)'
fi

# Core project/content setup
assert_success_json 'Create project (POST /api/projects)' 'POST' '/api/projects' "{\"project_id\":${PROJECT_ID},\"title\":\"Smoke Project\",\"description\":\"Temporary project for smoke tests\",\"start_date\":\"2025-04-01\",\"status\":\"Active\"}"
assert_failure_json 'Create project invalid date (400)' 'POST' '/api/projects' '400' "{\"project_id\":${PROJECT_ID},\"title\":\"Duplicate Smoke Project\",\"start_date\":\"04-01-2025\",\"status\":\"Active\"}"

assert_success_json 'Create content (POST /api/content)' 'POST' '/api/content' "{\"content_id\":${CONTENT_ID},\"project_id\":${PROJECT_ID},\"title\":\"Smoke Content\",\"content_type\":\"Video\",\"planned_publish_date\":\"2025-04-05\",\"current_state\":\"Draft\"}"
assert_failure_json 'Create content invalid project FK (404)' 'POST' '/api/content' '404' "{\"content_id\":$((CONTENT_ID + 2000)),\"project_id\":999999,\"title\":\"Bad Content\",\"content_type\":\"Video\",\"planned_publish_date\":\"2025-04-05\",\"current_state\":\"Draft\"}"

# Required query categories (1-10)
assert_success_json 'Q1 Insert task (POST /api/tasks)' 'POST' '/api/tasks' "{\"task_id\":${TASK_ID},\"content_id\":${CONTENT_ID},\"creator_id\":1,\"task_name\":\"Smoke Task\",\"priority\":1,\"due_date\":\"2025-04-10\",\"task_status\":\"Drafting\"}"
assert_failure_json 'Insert task duplicate name/content (409)' 'POST' '/api/tasks' '409' "{\"task_id\":$((TASK_ID + 50)),\"content_id\":${CONTENT_ID},\"creator_id\":1,\"task_name\":\"Smoke Task\",\"priority\":2,\"due_date\":\"2025-04-12\",\"task_status\":\"Review\"}"

assert_success_json 'Q2 Update task (PATCH /api/tasks/:taskId)' 'PATCH' "/api/tasks/${TASK_ID}" "{\"priority\":3,\"task_status\":\"Review\"}"
assert_failure_json 'Update task empty patch (400)' 'PATCH' "/api/tasks/${TASK_ID}" '400' '{}'

assert_success_json 'Q4 Selection query (GET /api/tasks)' 'GET' "/api/tasks?contentId=${CONTENT_ID}&logic=and"
assert_success_json 'Q5 Projection query (POST /api/query/content-projection)' 'POST' '/api/query/content-projection' '{"projectId":101,"columns":["content_id","title","current_state"]}'
assert_success_json 'Q6 Join query (GET /api/tasks/joined)' 'GET' "/api/tasks/joined?contentId=${CONTENT_ID}&logic=and"
assert_success_json 'Q7 GROUP BY report (GET /api/reports/tasks-per-creator)' 'GET' '/api/reports/tasks-per-creator'
assert_success_json 'Q8 HAVING report (GET /api/reports/creators-with-min-tasks)' 'GET' '/api/reports/creators-with-min-tasks?minCount=1'
assert_success_json 'Q9 Nested aggregation (GET /api/reports/projects/most-content)' 'GET' '/api/reports/projects/most-content'
assert_success_json 'Q10 Division (GET /api/reports/projects/:projectId/full-role-coverage)' 'GET' '/api/reports/projects/102/full-role-coverage'

# Additional core delete endpoints
assert_success_json 'Delete task endpoint (DELETE /api/tasks/:taskId)' 'DELETE' "/api/tasks/${TASK_ID}"
assert_failure_json 'Delete missing task (404)' 'DELETE' "/api/tasks/${TASK_ID}" '404'

assert_success_json 'Delete content endpoint (DELETE /api/content/:contentId)' 'DELETE' "/api/content/${CONTENT_ID}"
assert_failure_json 'Delete missing content (404)' 'DELETE' "/api/content/${CONTENT_ID}" '404'

# Create content/task for cascade-delete requirement check
assert_success_json 'Prepare cascade content (POST /api/content)' 'POST' '/api/content' "{\"content_id\":${CASCADE_CONTENT_ID},\"project_id\":${PROJECT_ID},\"title\":\"Cascade Content\",\"content_type\":\"Image\",\"planned_publish_date\":\"2025-04-11\",\"current_state\":\"Review\"}"
assert_success_json 'Prepare cascade task (POST /api/tasks)' 'POST' '/api/tasks' "{\"task_id\":${CASCADE_TASK_ID},\"content_id\":${CASCADE_CONTENT_ID},\"creator_id\":1,\"task_name\":\"Cascade Task\",\"priority\":2,\"due_date\":\"2025-04-15\",\"task_status\":\"Not Started\"}"

assert_success_json 'Q3 Delete project cascade (DELETE /api/projects/:projectId)' 'DELETE' "/api/projects/${PROJECT_ID}"
assert_failure_json 'Delete missing project (404)' 'DELETE' "/api/projects/${PROJECT_ID}" '404'

printf '\nSummary: %d passed, %d failed\n' "$PASS_COUNT" "$FAIL_COUNT"

if [[ "$FAIL_COUNT" -gt 0 ]]; then
    exit 1
fi
