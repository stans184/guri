-- 삼구리네 부부 전용 이메일 인증 + 실시간 동기화 SQL
-- Supabase SQL Editor에 붙여넣기 전에 맨 아래 남편/아내 이메일 2줄만 실제 이메일로 바꿔 실행하세요.
-- (권장) Authentication > Providers > Email > "Allow new users to sign up" 을 꺼두고,
--        Authentication > Users > "Add user" 로 남편·아내 계정 2개만 직접 생성하세요.

-- 1) 허용된 부부 2명 화이트리스트 테이블 (클라이언트에서 수정 불가)
create table if not exists public.guri_members (
  email text primary key,
  role text not null unique check (role in ('husband', 'wife')),
  created_at timestamptz not null default now()
);

alter table public.guri_members enable row level security;
revoke all on public.guri_members from anon, authenticated;
grant select on public.guri_members to authenticated;

drop policy if exists "guri_members_self_read" on public.guri_members;
create policy "guri_members_self_read"
  on public.guri_members for select
  to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 2) 로그인한 사용자의 역할('husband' | 'wife' | null)을 서버에서 검증해 반환
create or replace function public.guri_my_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role
  from public.guri_members
  where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  limit 1;
$$;

revoke all on function public.guri_my_role() from public;
grant execute on function public.guri_my_role() to authenticated;

-- 3) 부부 동기화 상태 테이블 (익명/제3자 전면 차단, 등록된 2명만 읽기·쓰기 허용)
create table if not exists public.guri_couple_state (
  room_id text primary key default 'samguri',
  payload jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.guri_couple_state enable row level security;
revoke all on public.guri_couple_state from anon;
grant select, insert, update on public.guri_couple_state to authenticated;

-- 기존 익명 정책이 있다면 모두 제거
drop policy if exists "guri_sync_read" on public.guri_couple_state;
drop policy if exists "guri_sync_insert" on public.guri_couple_state;
drop policy if exists "guri_sync_update" on public.guri_couple_state;
drop policy if exists "guri_couple_select" on public.guri_couple_state;
drop policy if exists "guri_couple_insert" on public.guri_couple_state;
drop policy if exists "guri_couple_update" on public.guri_couple_state;

create policy "guri_couple_select"
  on public.guri_couple_state for select
  to authenticated
  using (public.guri_my_role() is not null);

create policy "guri_couple_insert"
  on public.guri_couple_state for insert
  to authenticated
  with check (public.guri_my_role() is not null and char_length(room_id) between 3 and 64);

create policy "guri_couple_update"
  on public.guri_couple_state for update
  to authenticated
  using (public.guri_my_role() is not null)
  with check (public.guri_my_role() is not null and char_length(room_id) between 3 and 64);

-- 4) 실시간 변경 감지(Realtime) 활성화 (JWT 기반 RLS 자동 적용)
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

-- 5) 아래 두 이메일을 실제 남편·아내 이메일로 바꿔 실행하세요 (소문자 권장)
insert into public.guri_members (email, role) values
  ('husband@example.com', 'husband'),
  ('wife@example.com', 'wife')
on conflict (role) do update set email = excluded.email;
