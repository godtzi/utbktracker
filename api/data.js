// Vercel Serverless Function: simpan/ambil data per "kode sinkron" di Upstash Redis (REST API).
const crypto = require('crypto');
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

module.exports = async (req, res) => {
  try {
    if (!URL_ || !TOKEN) return res.status(500).json({ error: 'Database belum terhubung (env Upstash kosong)' });
    const code = String((req.method === 'GET' ? req.query.code : (req.body || {}).code) || '');
    if (code.length < 6 || code.length > 64) return res.status(400).json({ error: 'Kode minimal 6 karakter' });
    const key = 'utbk:' + crypto.createHash('sha256').update(code).digest('hex');

    if (req.method === 'GET') {
      const v = await redis(['GET', key]);
      return res.status(200).json({ data: v ? JSON.parse(v) : null });
    }
    if (req.method === 'POST') {
      const data = req.body && req.body.data;
      if (!data || typeof data !== 'object') return res.status(400).json({ error: 'Data tidak valid' });
      const s = JSON.stringify(data);
      if (s.length > 500000) return res.status(413).json({ error: 'Data terlalu besar' });
      await redis(['SET', key, s]);
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
