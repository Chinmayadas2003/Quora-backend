const test = require('node:test');
const assert = require('node:assert/strict');
const { parseQuestionPagination } = require('../src/utils/question-pagination');

test('question pagination defaults to the first page of 20', () => {
  assert.deepEqual(parseQuestionPagination({}), { page: 1, limit: 20 });
});

test('question pagination accepts values within configured bounds', () => {
  assert.deepEqual(parseQuestionPagination({ page: '10000', limit: '100' }), {
    page: 10000,
    limit: 100,
  });
});

test('question pagination rejects non-integers and values outside configured bounds', () => {
  for (const page of ['0', '-1', '1.5', '10001', '9007199254740992', ['2']]) {
    assert.ok(parseQuestionPagination({ page }).error, `expected invalid page: ${String(page)}`);
  }

  for (const limit of ['0', '1.5', '101', ['2']]) {
    assert.ok(parseQuestionPagination({ limit }).error, `expected invalid limit: ${String(limit)}`);
  }
});

test('question pagination rejects non-object query input', () => {
  assert.deepEqual(parseQuestionPagination(null), { error: 'query must be an object' });
});
