-- 삼구리네 부부 실시간 동기화 테이블 (Supabase SQL Editor에 그대로 붙여 실행하세요)
create table if not exists public.guri_couple_state (
  room_id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- RLS 활성화 및 가족 방 코드(room_id) 단위 접근 허용
alter table public.guri_couple_state enable row level security;

drop policy if exists "guri_sync_read" on public.guri_couple_state;
create policy "guri_sync_read"
  on public.guri_couple_state for select
  to anon, authenticated
  using (true);

drop policy if exists "guri_sync_insert" on public.guri_couple_state;
create policy "guri_sync_insert"
  on public.guri_couple_state for insert
  to anon, authenticated
  with check (char_length(room_id) between 3 and 64);

drop policy if exists "guri_sync_update" on public.guri_couple_state;
create policy "guri_sync_update"
  on public.guri_couple_state for update
  to anon, authenticated
  using (true)
  with check (char_length(room_id) between 3 and 64);

-- 실시간 변경 감지 활성화
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'guri_couple_state'
  ) then
    alter publication supabase_realtime add table public.guri_couple_state;
  end if;
end $$;
