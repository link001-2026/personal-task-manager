// api/tasks.js —— 任务增改删（POST 新建 / PATCH 更新 / DELETE 删除）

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

function toRow(t) {
  return {
    id: t.id, title: t.title, subject: t.subject, tags: t.tags || [],
    priority: t.priority, due: t.due, est: t.est || 0, actual: t.actual || 0,
    status: t.status, done_at: t.doneAt || '', goal_id: t.goalId || '',
    note: t.note || '', repeat: t.repeat || '', created_at: t.createdAt || ''
  };
}

function toJs(r) {
  return {
    id: r.id, title: r.title, subject: r.subject, tags: r.tags || [],
    priority: r.priority, due: r.due, est: r.est || 0, actual: r.actual || 0,
    status: r.status, doneAt: r.done_at || '', goalId: r.goal_id || '',
    note: r.note || '', repeat: r.repeat || '', createdAt: r.created_at || ''
  };
}

module.exports = async (req, res) => {
  const sb = getSupabase();
  if (!sb) return sendJson(res, 500, { error: '缺少 SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' });
  const body = readBody(req);

  try {
    if (req.method === 'POST') {
      const row = toRow(body);
      const { data, error } = await sb.from('tasks').insert(row).select();
      if (error) throw error;
      return sendJson(res, 201, { task: toJs(data[0]) });
    }

    if (req.method === 'PATCH') {
      const { id, patch } = body;
      if (!id) return sendJson(res, 400, { error: '缺少任务 id' });
      const { data, error } = await sb.from('tasks').update(toRow(patch)).eq('id', id).select();
      if (error) throw error;
      return sendJson(res, 200, { task: toJs(data[0]) });
    }

    if (req.method === 'DELETE') {
      const { id } = body;
      if (!id) return sendJson(res, 400, { error: '缺少任务 id' });
      const { error } = await sb.from('tasks').delete().eq('id', id);
      if (error) throw error;
      return sendJson(res, 200, { ok: true });
    }

    sendJson(res, 405, { error: 'method not allowed' });
  } catch (e) {
    sendJson(res, 500, { error: e.message });
  }
};
