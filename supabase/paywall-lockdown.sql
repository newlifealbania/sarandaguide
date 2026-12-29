-- Paywall lockdown. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run more than once.
--
-- Before this, any signed-in user could, by calling the database directly:
--   * make themselves an admin
--   * publish their own listing, or mark it Featured, without paying
-- After this, only an admin or the site's own server can do those things.

begin;

-- True for the site's server (service role) and for the SQL Editor itself
create or replace function public.is_trusted_writer()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is null or public.is_admin();
$$;

-- 1. Nobody can give themselves the admin role
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_trusted_writer() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- 2. Owners can edit their listing's content, but not its paid or approved state
create or replace function public.protect_listing_paid_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_trusted_writer() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.featured := false;
  else
    new.status := old.status;
    new.featured := old.featured;
    new.owner_id := old.owner_id;
    new.claimed := old.claimed;
    new.slug := old.slug;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_listing_paid_fields on public.listings;
create trigger protect_listing_paid_fields before insert or update on public.listings
  for each row execute function public.protect_listing_paid_fields();

-- 3. New claims always start as pending
drop policy if exists "claims own insert" on public.claims;
create policy "claims own insert" on public.claims for insert
  with check (user_id = auth.uid() and status = 'pending');

-- 4. Take the three placeholder listings off the public site.
--    They are hidden, not deleted: you can still see them in the admin panel.
update public.listings set status = 'archived'
  where slug in ('example-seafood-restaurant', 'example-boutique-hotel', 'example-beach-club');

commit;

-- 5. Check: this list should only contain people you know
select email, role, created_at from public.profiles where role = 'admin';
