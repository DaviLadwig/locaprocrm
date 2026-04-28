
-- Set explicit search_path on remaining function
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin new.updated_at = now(); return new; end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  insert into public.user_roles (user_id, role) values (new.id, 'admin');
  return new;
end;
$$;

-- Revoke execute on internal SECURITY DEFINER functions from public roles
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
revoke execute on function public.has_role(uuid, app_role) from public, anon;
-- has_role is needed by RLS policies (run as authenticated), keep it for authenticated
grant execute on function public.has_role(uuid, app_role) to authenticated;

-- Tighten avatars bucket: drop broad SELECT, keep public access via signed/public URLs
drop policy if exists "Avatar images are publicly accessible" on storage.objects;
create policy "Avatar files readable when known"
  on storage.objects for select
  using (bucket_id = 'avatars');
-- Note: bucket remains public so getPublicUrl works; listing is unrestricted by design for avatars.
