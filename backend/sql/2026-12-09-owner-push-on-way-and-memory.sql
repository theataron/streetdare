-- 9 Dec 2026: two more owner pushes through the push-scan Edge Function.
-- "Someone's on their way over" (play_events.event = 'show') and "New memory in your sky" (encounters.goodbye turns 'sent').
create or replace function private.on_play_event()
 returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if new.event in ('scan','show') and new.shirt_id is not null and new.shirt_id <> 'demo' then
    perform private.run_push_scan(new.id);
  end if;
  return new;
end $f$;

create or replace function private.run_push_memory(p_id uuid)
 returns void language sql security definer set search_path to '' as $f$
  select net.http_post(
    url := 'https://jlnsqerwiwmbqpzzcskf.supabase.co/functions/v1/push-scan',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select value from private.app_secrets where name = 'recap')),
    body := jsonb_build_object('encounter', p_id), timeout_milliseconds := 30000);
  select null::void;
$f$;

create or replace function private.on_encounter_sent()
 returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if new.goodbye = 'sent' and old.goodbye is distinct from 'sent' and coalesce(new.shirt_id,'') <> 'demo' then
    perform private.run_push_memory(new.id);
  end if;
  return new;
end $f$;

drop trigger if exists encounters_push_memory on public.encounters;
create trigger encounters_push_memory after update of goodbye on public.encounters
  for each row execute function private.on_encounter_sent();
