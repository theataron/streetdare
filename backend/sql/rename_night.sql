-- Lets the group leader rename their Shirtless Pass group (30 Nov 2026).
-- Group names are not unique; nights.id (uuid) is the unique id. Run once in Supabase → SQL editor.
create or replace function public.rename_night(p_night uuid, p_name text)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare v text := btrim(coalesce(p_name, ''));
begin
  if auth.uid() is null then return jsonb_build_object('status','login'); end if;
  if char_length(v) < 1 or char_length(v) > 40 then return jsonb_build_object('status','bad_name'); end if;
  update public.nights set name = v where id = p_night and (created_by = auth.uid() or private.is_admin());
  if not found then return jsonb_build_object('status','not_host'); end if;
  return jsonb_build_object('status','ok','name', v);
end $$;
revoke all on function public.rename_night(uuid, text) from public, anon;
grant execute on function public.rename_night(uuid, text) to authenticated;
