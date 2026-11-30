-- Portfolio supabase-setup.sql v1.9 (2026-12-01)
-- 라이브러리용 Supabase 설정. Supabase 대시보드 → SQL Editor에 통째로 붙여 넣고 Run 하세요.
-- 관리자 계정 이메일: 'admin@portfolio.local' (library-config.js의 ADMIN_EMAIL과 같아야 함, 바꾸면 두 곳 모두)

-- 1) 관리자 확인 함수 : 로그인한 사람의 이메일이 이 주소일 때만 관리자
create or replace function public.is_library_admin()
returns boolean
language sql
stable
as $$
    select coalesce(auth.jwt() ->> 'email', '') = 'admin@portfolio.local';
$$;

-- 2) 라이브러리 목록 테이블
create table if not exists public.library_items (
    id           uuid primary key default gen_random_uuid(),
    created_at   timestamptz not null default now(),
    title        text not null,
    category     text not null default 'etc' check (category in ('model', 'effect', 'blend', 'etc')),
    project      text not null default '',
    description  text not null default '',
    file_path    text not null,          -- library-files 안의 경로 (비공개)
    file_name    text not null,          -- 다운로드할 때 쓸 원래 파일 이름
    file_size    bigint not null default 0,
    preview_path text,                   -- library-previews 안의 경로 (공개)
    preview_type text check (preview_type in ('image', 'video'))
);

alter table public.library_items enable row level security;

drop policy if exists "library: 누구나 목록 보기" on public.library_items;
create policy "library: 누구나 목록 보기" on public.library_items
    for select using (true);

drop policy if exists "library: 관리자 추가" on public.library_items;
create policy "library: 관리자 추가" on public.library_items
    for insert to authenticated with check (public.is_library_admin());

drop policy if exists "library: 관리자 수정" on public.library_items;
create policy "library: 관리자 수정" on public.library_items
    for update to authenticated using (public.is_library_admin()) with check (public.is_library_admin());

drop policy if exists "library: 관리자 삭제" on public.library_items;
create policy "library: 관리자 삭제" on public.library_items
    for delete to authenticated using (public.is_library_admin());

-- 3) 저장 공간 2개
--    library-files    : 원본 (비공개) — 관리자만 업로드·다운로드·삭제
--    library-previews : 미리보기 (공개) — 누구나 보기, 관리자만 업로드·삭제
insert into storage.buckets (id, name, public)
values ('library-files', 'library-files', false),
       ('library-previews', 'library-previews', true)
on conflict (id) do nothing;

drop policy if exists "library-files: 관리자 다운로드" on storage.objects;
create policy "library-files: 관리자 다운로드" on storage.objects
    for select to authenticated using (bucket_id = 'library-files' and public.is_library_admin());

drop policy if exists "library-files: 관리자 업로드" on storage.objects;
create policy "library-files: 관리자 업로드" on storage.objects
    for insert to authenticated with check (bucket_id = 'library-files' and public.is_library_admin());

drop policy if exists "library-files: 관리자 삭제" on storage.objects;
create policy "library-files: 관리자 삭제" on storage.objects
    for delete to authenticated using (bucket_id = 'library-files' and public.is_library_admin());

drop policy if exists "library-previews: 관리자 조회" on storage.objects;
create policy "library-previews: 관리자 조회" on storage.objects
    for select to authenticated using (bucket_id = 'library-previews' and public.is_library_admin());

drop policy if exists "library-previews: 관리자 업로드" on storage.objects;
create policy "library-previews: 관리자 업로드" on storage.objects
    for insert to authenticated with check (bucket_id = 'library-previews' and public.is_library_admin());

drop policy if exists "library-previews: 관리자 삭제" on storage.objects;
create policy "library-previews: 관리자 삭제" on storage.objects
    for delete to authenticated using (bucket_id = 'library-previews' and public.is_library_admin());
