-- NOT APPLIED YET (8 Dec 2026). Lets a scanner add several goodbye photos to one encounter.
-- Additive only: a new column, a new function, and one new key in private.encounter_json.
-- After applying: memories.js can call encounter_add_photos with the uploaded paths, and
-- nights.js should show e.photos next to e.photo.

alter table public.encounters add column if not exists photos text[] not null default '{}';

create or replace function public.encounter_add_photos(p_shirt text, p_device text, p_photos text[])
 returns text language plpgsql security definer set search_path to ''
as $function$
declare v_dev text := left(coalesce(p_device, ''), 40); v_enc uuid; v_more text[];
begin
  v_enc := private.encounter_for(p_shirt, v_dev, false);
  if v_enc is null then return 'no'; end if;
  select coalesce(array_agg(x), '{}') into v_more
    from (select btrim(y) x from unnest(coalesce(p_photos, '{}')) y limit 12) s
    where x <> '' and x like p_shirt || '/' || v_dev || '/%' and x not like '%..%';
  update public.encounters
     set photos = (select coalesce(array_agg(z), '{}') from (select distinct unnest(photos || v_more) z) q)[1:12], updated_at = now()
   where id = v_enc;
  return 'ok';
end $function$;
revoke all on function public.encounter_add_photos(text, text, text[]) from public;
grant execute on function public.encounter_add_photos(text, text, text[]) to anon, authenticated;

-- and in private.encounter_json add:  'photos', to_jsonb(coalesce(e.photos, '{}')),
