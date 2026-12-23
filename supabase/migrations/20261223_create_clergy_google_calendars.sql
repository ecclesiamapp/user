-- Migration: Integração Bidirecional Google Calendar por Sacerdote (Clero)
-- Isolamento multi-tenant por parish_id e tokens cifrados server-side

create table if not exists public.clergy_google_calendars (
  id uuid primary key default gen_random_uuid(),
  parish_id uuid not null references public.parishes(id) on delete cascade,
  clergy_id uuid not null references public.clergy(id) on delete cascade,
  google_email text,
  calendar_id text not null default 'primary',
  calendar_summary text,
  access_token_encrypted text,
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  sync_enabled boolean not null default true,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clergy_google_calendars_clergy_unique unique (clergy_id)
);

create index if not exists idx_clergy_google_calendars_parish
  on public.clergy_google_calendars (parish_id);

alter table public.pastoral_appointments
  add column if not exists google_event_id text;

alter table public.clergy_google_calendars enable row level security;

-- Bloqueio total para anon; apenas admins autenticados da própria paróquia (ou superadmin)
drop policy if exists "clergy_gcal_admin_select" on public.clergy_google_calendars;
create policy "clergy_gcal_admin_select"
  on public.clergy_google_calendars
  for select
  to authenticated
  using (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and (
          up.role = 'superadmin'
          or (up.parish_id = clergy_google_calendars.parish_id and up.role in ('paroco', 'secretaria', 'admin'))
        )
    )
  );

drop policy if exists "clergy_gcal_admin_write" on public.clergy_google_calendars;
create policy "clergy_gcal_admin_write"
  on public.clergy_google_calendars
  for all
  to authenticated
  using (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and (
          up.role = 'superadmin'
          or (up.parish_id = clergy_google_calendars.parish_id and up.role in ('paroco', 'secretaria', 'admin'))
        )
    )
  )
  with check (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and (
          up.role = 'superadmin'
          or (up.parish_id = clergy_google_calendars.parish_id and up.role in ('paroco', 'secretaria', 'admin'))
        )
    )
  );
