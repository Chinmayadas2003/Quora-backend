const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_PAGE = 10000;
const MAX_LIMIT = 100;

function parsePositiveInteger(value, fallback, maximum) {
    if (value === undefined) {
        return fallback;
    }

    if (typeof value !== 'string' && typeof value !== 'number') {
        return null;
    }

    const text = String(value).trim();
    if (!/^\d+$/.test(text)) {
        return null;
    }

    const parsed = Number(text);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
        return null;
    }

    return parsed;
}

function parseQuestionPagination(query = {}) {
    if (!query || typeof query !== 'object' || Array.isArray(query)) {
        return { error: 'query must be an object' };
    }

    const page = parsePositiveInteger(query.page, DEFAULT_PAGE, MAX_PAGE);
    if (page === null) {
        return { error: `page must be an integer from 1 to ${MAX_PAGE}` };
    }

    const limit = parsePositiveInteger(query.limit, DEFAULT_LIMIT, MAX_LIMIT);
    if (limit === null) {
        return { error: `limit must be an integer from 1 to ${MAX_LIMIT}` };
    }

    return { page, limit };
}

module.exports = { parseQuestionPagination };
