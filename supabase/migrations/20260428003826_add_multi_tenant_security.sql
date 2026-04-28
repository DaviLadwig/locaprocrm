-- Create a tenant table for multi-tenant isolation
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  nome_empresa text not null,
  plano text not null default 'free',
  ativo boolean not null default true,
  limite_usuarios integer not null default 1,
  limite_equipamentos integer not null default 10,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Default tenant for existing rows and initial signups
insert into public.tenants (id, nome_empresa, plano, ativo)
values ('00000000-0000-0000-0000-000000000001', 'LocaPro Default Tenant', 'free', true)
on conflict (id) do nothing;

-- Add tenant_id to existing business tables
alter table public.profiles
  add column if not exists tenant_id uuid not null default '00000000-0000-0000-0000-000000000001';

alter table public.user_roles
  add column if not exists tenant_id uuid not null default '00000000-0000-0000-0000-000000000001';

update public.profiles
set tenant_id = '00000000-0000-0000-0000-000000000001'
where tenant_id is null;

update public.user_roles
set tenant_id = '00000000-0000-0000-0000-000000000001'
where tenant_id is null;

alter table public.profiles
  add constraint profiles_tenant_fk foreign key (tenant_id) references public.tenants(id) on delete cascade;

alter table public.user_roles
  add constraint user_roles_tenant_fk foreign key (tenant_id) references public.tenants(id) on delete cascade;

create unique index if not exists user_roles_unique_per_tenant on public.user_roles (user_id, role, tenant_id);

-- Helpers for tenant-aware policies
create or replace function public.current_tenant_id()
returns uuid
language sql stable
as $$
  select tenant_id from public.profiles where id = auth.uid();
$$;

create or replace function public.has_tenant_role(_role public.app_role, _tenant_id uuid)
returns boolean
language sql stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role = _role
      and tenant_id = _tenant_id
  );
$$;

grant execute on function public.current_tenant_id() to authenticated;
grant execute on function public.has_tenant_role(public.app_role, uuid) to authenticated;

-- Secure profiles table with tenant-aware RLS policies
alter table public.profiles enable row level security;

drop policy if exists "Profiles viewable by authenticated" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users insert own profile" on public.profiles;

create policy "Profiles can read same tenant"
  on public.profiles for select to authenticated
  using (tenant_id = public.current_tenant_id());

create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id and tenant_id = public.current_tenant_id())
  with check (auth.uid() = id and tenant_id = public.current_tenant_id());

create policy "Users insert own profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id and tenant_id = '00000000-0000-0000-0000-000000000001');

-- Secure user_roles table with tenant-aware RLS policies
alter table public.user_roles enable row level security;

drop policy if exists "Users view own roles" on public.user_roles;
drop policy if exists "Admins view all roles" on public.user_roles;
drop policy if exists "Admins manage roles" on public.user_roles;

create policy "User roles readable within tenant"
  on public.user_roles for select to authenticated
  using (tenant_id = public.current_tenant_id());

create policy "Admins manage roles within tenant"
  on public.user_roles for insert, update, delete to authenticated
  using (public.has_tenant_role('admin', public.current_tenant_id()))
  with check (tenant_id = public.current_tenant_id());

-- Update new-user trigger to assign tenant_id on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, avatar_url, tenant_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    '00000000-0000-0000-0000-000000000001'
  );
  insert into public.user_roles (user_id, role, tenant_id)
  values (new.id, 'admin', '00000000-0000-0000-0000-000000000001');
  return new;
end;
$$;
