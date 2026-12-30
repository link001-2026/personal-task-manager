// api/state.js —— 读取任务与目标全量数据（GET）
// 部署在 Vercel Node 运行时，Supabase 凭据从环境变量读取，代码中不含明文密钥。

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

function taskToJs(r) {
  return {
    id: r.id, title: r.title, subject: r.subject, tags: r.tags || [],
    priority: r.priority, due: r.due, est: r.est || 0, actual: r.actual || 0,
    status: r.status, doneAt: r.done_at || '', goalId: r.goal_id || '',
    note: r.note || '', repeat: r.repeat || '', createdAt: r.created_at || ''
  };
}

function goalToJs(r) {
  return {
    id: r.id, name: r.name, type: r.type, subject: r.subject,
    target: r.target || 0, end: r.end_date || ''
  };
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
  const sb = getSupabase();
  if (!sb) return sendJson(res, 500, { error: '缺少 SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' });

  try {
    const [{ data: taskRows, error: e1 }, { data: goalRows, error: e2 }] = await Promise.all([
      sb.from('tasks').select(),
      sb.from('goals').select()
    ]);
    if (e1) throw e1;
    if (e2) throw e2;
    sendJson(res, 200, { tasks: (taskRows || []).map(taskToJs), goals: (goalRows || []).map(goalToJs) });
  } catch (e) {
    sendJson(res, 500, { error: e.message });
  }
};
