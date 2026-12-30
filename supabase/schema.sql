-- ============================================================
-- 个人任务管理系统 · Supabase 建表脚本
-- 用法：Supabase Dashboard → SQL Editor → 新建 Query → 整段粘贴 → Run
--       可重复执行，不会报错。
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- 任务表 ----------
create table if not exists public.tasks (
  id          text primary key,                 -- 任务编号（前端生成的 uid）
  title       text not null,                  -- 任务标题
  subject     text not null default '其他',   -- 高数 / 英语 / 专业课 / 其他
  tags        jsonb not null default '[]'::jsonb, -- 标签数组，最多 3 个
  priority    text not null default 'P2',     -- P0 / P1 / P2 / P3
  due         text,                           -- 截止时间（本地 datetime 字符串，避免时区偏移）
  est         integer not null default 0,     -- 预估时长（分钟）
  actual      integer not null default 0,    -- 实际时长（分钟）
  status      text not null default 'todo',  -- todo / doing / done / cancel
  done_at     text,                           -- 完成时间，未完成或已取消为空
  goal_id     text,                           -- 关联目标编号，对应 goals.id，可不关联
  note        text not null default '',       -- 备注
  repeat      text not null default '',       -- 不重复 / daily / weekly
  created_at  text                            -- 创建时间
);

comment on table  public.tasks is '任务表：个人任务与学习计划条目';
comment on column public.tasks.tags is '标签数组，如 ["刷题","背诵"]';
comment on column public.tasks.status is 'todo 待开始 / doing 进行中 / done 已完成 / cancel 已取消';

create index if not exists tasks_status_idx     on public.tasks (status);
create index if not exists tasks_goal_id_idx    on public.tasks (goal_id);
create index if not exists tasks_due_idx         on public.tasks (due);

-- ---------- 学习目标表 ----------
create table if not exists public.goals (
  id       text primary key,                  -- 目标编号
  name     text not null,                     -- 目标名称
  type     text not null default '其他',      -- 刷题 / 背诵 / 项目 / 其他
  subject  text not null default '其他',
  target   integer not null default 10,       -- 目标量
  end_date text                               -- 截止日期
);

comment on table public.goals is '学习目标表：一个阶段要完成的总量';

-- ---------- 关系说明 ----------
-- tasks.goal_id 对应 goals.id；一个目标可关联多条任务，未关联时为空字符串。
-- 服务端使用 Service Role Key 读写，绕过 RLS；本脚本不开启行级安全策略。

-- ---------- 自检：插入一条示例后删除 ----------
insert into public.tasks (id, title, subject, tags, priority, due, est, actual, status, note)
values ('smoke-test', '自检任务', '其他', '["自检"]', 'P2', '', 10, 0, 'todo', '建表自检');

delete from public.tasks where id = 'smoke-test';

-- 查看当前数据
select count(*) as 任务数 from public.tasks;
select count(*) as 目标数 from public.goals;
