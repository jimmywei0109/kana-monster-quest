-- =============================================================================
-- 假名小怪獸：日語冒險物語 (Kana Monster Quest)
-- Supabase 雲端多使用者存檔資料表 + 摘要統計欄位 + RLS 安全權限規則
-- 使用方式：複製整份貼到 Supabase Dashboard -> SQL Editor -> Run
-- =============================================================================

create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  player_name text not null default '冒險者',
  email text not null default '',
  highest_level text not null default '五十音',
  cleared_stages integer not null default 0,
  total_stars integer not null default 0,
  total_writes integer not null default 0,
  total_reads integer not null default 0,
  streak_days integer not null default 1,
  save_json jsonb not null,
  updated_at timestamptz not null default now()
);

-- 若是舊版資料表升級，自動補上獨立摘要欄位
alter table public.player_saves
  add column if not exists email text not null default '',
  add column if not exists highest_level text not null default '五十音',
  add column if not exists cleared_stages integer not null default 0,
  add column if not exists total_stars integer not null default 0,
  add column if not exists total_writes integer not null default 0,
  add column if not exists total_reads integer not null default 0,
  add column if not exists streak_days integer not null default 1;

-- 自動將既有存檔 JSON 的數據回填至新欄位
update public.player_saves ps
set
  email = coalesce((select u.email from auth.users u where u.id = ps.user_id), ps.email, ''),
  cleared_stages = coalesce((select count(*) from jsonb_object_keys(ps.save_json->'clearedStages')), 0),
  total_stars = coalesce((select sum((val->>'stars')::int) from jsonb_each(ps.save_json->'clearedStages') as t(k, val)), 0),
  total_writes = coalesce((ps.save_json->>'totalWrites')::int, 0),
  total_reads = coalesce((ps.save_json->>'totalReads')::int, 0),
  streak_days = coalesce((ps.save_json->>'streakDays')::int, 1),
  highest_level = case
    when ps.save_json->'unlockedIslands' ? 'n1' then 'N1'
    when ps.save_json->'unlockedIslands' ? 'n2' then 'N2'
    when ps.save_json->'unlockedIslands' ? 'n3' then 'N3'
    when ps.save_json->'unlockedIslands' ? 'n4' then 'N4'
    when ps.save_json->'unlockedIslands' ? 'n5' then 'N5'
    else '五十音'
  end;

-- 啟用 Row Level Security（確保每位玩家只能讀寫自己的存檔）
alter table public.player_saves enable row level security;
grant select, insert, update on public.player_saves to authenticated;

drop policy if exists "Players can read own save" on public.player_saves;
create policy "Players can read own save"
  on public.player_saves
  for select
  using (auth.uid() = user_id);

drop policy if exists "Players can insert own save" on public.player_saves;
create policy "Players can insert own save"
  on public.player_saves
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Players can update own save" on public.player_saves;
create policy "Players can update own save"
  on public.player_saves
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
