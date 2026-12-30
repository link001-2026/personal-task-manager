// api/goals.js —— 学习目标增改删（POST 新建 / PATCH 更新 / DELETE 删除）

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  const body = req.body;
  if (!body) return {};
  if (typeof body === 'object') return body;
  try { return JSON.parse(body); } catch { return {}; }
}

function toRow(g) {
  return { id: g.id, name: g.name, type: g.type, subject: g.subject, target: g.target || 0, end_date: g.end || '' };
}

function toJs(r) {
  return { id: r.id, name: r.name, type: r.type, subject: r.subject, target: r.target || 0, end: r.end_date || '' };
}

module.exports = async (req, res) => {
  const sb = getSupabase();
  if (!sb) return sendJson(res, 500, { error: '缺少 SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' });
  const body = readBody(req);

  try {
    if (req.method === 'POST') {
      const { data, error } = await sb.from('goals').insert(toRow(body)).select();
      if (error) throw error;
      return sendJson(res, 201, { goal: toJs(data[0]) });
    }

    if (req.method === 'PATCH') {
      const { id, patch } = body;
      if (!id) return sendJson(res, 400, { error: '缺少目标 id' });
      const { data, error } = await sb.from('goals').update(toRow(patch)).eq('id', id).select();
      if (error) throw error;
      return sendJson(res, 200, { goal: toJs(data[0]) });
    }

    if (req.method === 'DELETE') {
      const { id } = body;
      if (!id) return sendJson(res, 400, { error: '缺少目标 id' });
      const { error } = await sb.from('goals').delete().eq('id', id);
      if (error) throw error;
      return sendJson(res, 200, { ok: true });
    }

    sendJson(res, 405, { error: 'method not allowed' });
  } catch (e) {
    sendJson(res, 500, { error: e.message });
  }
};
