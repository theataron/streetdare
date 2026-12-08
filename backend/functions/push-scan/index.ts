// STREETDARE scan push: when someone scans a shirt, the owner gets a push on their phone.
// Woken by the trigger on public.play_events (private.on_play_event -> private.run_push_scan), only for event = 'scan'.
// Same keys and secret as push-chat: private.app_secrets via public.vapid_keys(), header x-cron-secret.
// Body { "id": <play_events.id> } - one scan. Body { "check": true } - health check.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

type L = "en" | "es" | "hu";
const T: Record<L, { title: string; first: string; more: string }> = {
  en: { title: "Someone just scanned your shirt", first: "They're picking a dare right now. Look around.", more: "That's {n} people tonight. Look around." },
  es: { title: "Alguien acaba de escanear tu camiseta", first: "Está eligiendo un reto ahora mismo. Mira a tu alrededor.", more: "Ya van {n} personas esta noche. Mira a tu alrededor." },
  hu: { title: "Valaki most szkennelte be a pólódat", first: "Épp kihívást választ. Nézz körül!", more: "Ma este már {n} ember. Nézz körül!" },
};
const lang = (x: string | null | undefined): L => (x === "es" || x === "hu" ? x : "en");

Deno.serve(async (req) => {
  const { data: ok } = await sb.rpc("recap_secret_ok", { p: req.headers.get("x-cron-secret") ?? "" });
  if (!ok) return new Response("forbidden", { status: 403 });

  const body = await req.json().catch(() => ({}));
  const { data: keys } = await sb.rpc("vapid_keys");
  const s = (keys ?? {}) as Record<string, string>;
  if (body.check) return Response.json({ has_keys: !!(s.vapid_private && s.vapid_public) });
  if (!s.vapid_private || !s.vapid_public) return new Response("vapid keys missing", { status: 500 });
  if (!body.id) return new Response("no id", { status: 400 });
  webpush.setVapidDetails(s.vapid_subject || "mailto:hello@streetdare.com", s.vapid_public, s.vapid_private);

  const { data: ev } = await sb.from("play_events").select("id, event, shirt_id, device_id, created_at").eq("id", body.id).maybeSingle();
  if (!ev || ev.event !== "scan" || !ev.shirt_id) return Response.json({ sent: 0, skipped: "not a scan" });

  const { data: shirt } = await sb.from("shirts").select("id, owner_id").eq("id", ev.shirt_id).maybeSingle();
  if (!shirt?.owner_id) return Response.json({ sent: 0, skipped: "shirt has no owner" });

  // the same phone scanning again within 30 minutes is not news; and at most one buzz every 20 seconds per shirt
  const since6h = new Date(Date.now() - 6 * 3600e3).toISOString();
  const { data: recent } = await sb.from("play_events").select("id, device_id, created_at")
    .eq("shirt_id", ev.shirt_id).eq("event", "scan").gte("created_at", since6h).neq("id", ev.id);
  const at = +new Date(ev.created_at);
  const r = recent ?? [];
  if (ev.device_id && r.some((x) => x.device_id === ev.device_id && at - +new Date(x.created_at) < 30 * 60e3 && at >= +new Date(x.created_at)))
    return Response.json({ sent: 0, skipped: "same phone again" });
  if (r.some((x) => at - +new Date(x.created_at) >= 0 && at - +new Date(x.created_at) < 20e3))
    return Response.json({ sent: 0, skipped: "too soon" });

  const { data: subs } = await sb.from("push_subs").select("id, endpoint, p256dh, auth").eq("profile_id", shirt.owner_id);
  if (!subs?.length) return Response.json({ sent: 0, skipped: "owner has no notifications on" });

  const { data: prof } = await sb.from("profiles").select("lang").eq("id", shirt.owner_id).maybeSingle();
  const w = T[lang(prof?.lang)];
  const people = new Set([...r.filter((x) => +new Date(x.created_at) <= at).map((x) => x.device_id), ev.device_id]).size;
  const payload = JSON.stringify({
    title: w.title,
    body: people > 1 ? w.more.replace("{n}", String(people)) : w.first,
    tag: `scan-${shirt.id}`,
    url: "/nights/",
  });

  let sent = 0;
  const dead: string[] = [];
  await Promise.all(subs.map(async (sub) => {
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload, { TTL: 900, urgency: "high" });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) dead.push(sub.id);
    }
  }));
  if (dead.length) await sb.from("push_subs").delete().in("id", dead);
  return Response.json({ sent, dropped: dead.length });
});
