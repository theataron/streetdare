-- 15 Dec 2026: the star signature. Aron asked for it (replaces typing the 4-digit dare code).
-- shirt_codes.code now holds either 4 digits (as before) or "S:" + 4-9 stars in drawing order.
-- confirm_dare is unchanged: it already compares the text exactly.
alter table public.shirt_codes drop constraint if exists shirt_codes_code_check;
alter table public.shirt_codes add constraint shirt_codes_code_check check (code ~ '^([0-9]{4}|S:[1-9]{4,9})$');

-- which pad the scan page shows: 'sig' or 'pin'. Says nothing about the shape or the digits.
create or replace function public.shirt_code_kind(p_id text)
 returns text language sql stable security definer set search_path to ''
as $$ select case when c.code like 'S:%' then 'sig' else 'pin' end from public.shirt_codes c where c.shirt_id = lower(p_id) $$;
revoke all on function public.shirt_code_kind(text) from public;
grant execute on function public.shirt_code_kind(text) to anon, authenticated;
