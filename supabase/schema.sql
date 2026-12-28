-- =============================================================================
-- 假名小怪獸：日語冒險物語 (Kana Monster Quest)
-- Supabase 雲端多使用者存檔資料表 + RLS 安全權限規則
-- 使用方式：複製整份檔案貼到 Supabase Dashboard -> SQL Editor -> Run
-- =============================================================================

create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  player_name text not null default '冒險者',
  save_json jsonb not null,
  updated_at timestamptz not null default now()
);

-- 啟用 Row Level Security（確保每位玩家只能讀寫自己的存檔）
alter table public.player_saves enable row level security;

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
