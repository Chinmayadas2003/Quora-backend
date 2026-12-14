const test = require('node:test');
const assert = require('node:assert/strict');
const { app } = require('../src/index');
const { Question } = require('../src/models');

async function withServer(run) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('question list applies default and requested pagination and rejects invalid bounds', async () => {
  const originalFind = Question.find;
  const observedQueries = [];

  Question.find = (filter) => {
    const captured = { filter };
    return {
      sort(value) {
        captured.sort = value;
        return this;
      },
      skip(value) {
        captured.skip = value;
        return this;
      },
      limit(value) {
        captured.limit = value;
        observedQueries.push(captured);
        return Promise.resolve([{ id: 'mock-question' }]);
      },
    };
  };

  try {
    await withServer(async (baseUrl) => {
      const defaults = await fetch(`${baseUrl}/api/v1/questions`);
      assert.equal(defaults.status, 200);
      assert.deepEqual((await defaults.json()).data, [{ id: 'mock-question' }]);
      assert.deepEqual(observedQueries[0], {
        filter: {},
        sort: { created_at: -1, _id: -1 },
        skip: 0,
        limit: 20,
      });

      const requested = await fetch(`${baseUrl}/api/v1/questions?page=2&limit=10`);
      assert.equal(requested.status, 200);
      assert.deepEqual((await requested.json()).data, [{ id: 'mock-question' }]);
      assert.deepEqual(observedQueries[1], {
        filter: {},
        sort: { created_at: -1, _id: -1 },
        skip: 10,
        limit: 10,
      });

      const invalid = await fetch(`${baseUrl}/api/v1/questions?limit=101`);
      assert.equal(invalid.status, 400);
      const invalidBody = await invalid.json();
      assert.equal(invalidBody.success, false);
      assert.match(invalidBody.error.details, /limit/);
      assert.equal(observedQueries.length, 2);
    });
  } finally {
    Question.find = originalFind;
  }
});
