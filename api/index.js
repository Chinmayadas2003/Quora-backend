const crypto = require('crypto');
const { app } = require('../src/index');
const connectToDB = require('../src/config/db.config');

let connection;
module.exports = async (req, res) => {
  const expected = process.env.DEMO_ACCESS_TOKEN;
  const provided = req.headers['x-demo-token'];
  if (!expected || typeof provided !== 'string' || Buffer.byteLength(expected) !== Buffer.byteLength(provided) || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    connection ||= connectToDB().catch(error => { connection = undefined; throw error; });
    await connection;
    return app(req, res);
  } catch {
    return res.status(503).json({ error: 'Database unavailable' });
  }
};
