// STREETDARE owner pushes: the shirt's owner gets a push on their phone when
//  - someone scans the shirt (play_events.event = 'scan'),
//  - someone is on their way over (event = 'show': the scanner tapped "I'm in, show {name}") - 9 Dec 2026,
//  - someone left a new memory (encounters.goodbye turns 'sent') - 9 Dec 2026. Body { "encounter": <uuid> }.
// Woken by triggers on public.play_events and public.encounters (private.run_push_scan / private.run_push_memory).
// Same keys and secret as push-chat: private.app_secrets via public.vapid_keys(), header x-cron-secret.
// Body { "id": <play_events.id> } - one scan. Body { "check": true } - health check.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

type L = "en" | "es" | "hu";
const W: Record<L, { title: string; body: string }> = {
  en: { title: "Someone's on their way over", body: "They've picked a dare to do with you. Get ready." },
  es: { title: "Alguien viene hacia ti", body: "Ya ha elegido un reto para hacer contigo. Prepárate." },
  hu: { title: "Valaki jön feléd", body: "Már kiválasztott egy kihívást, amit veled csinálna. Készülj!" },
};
const M: Record<L, { title: string; body: string }> = {
  en: { title: "New memory in your sky", body: "Someone from tonight left you something. Open it tomorrow morning." },
  es: { title: "Nuevo recuerdo en tu cielo", body: "Alguien de esta noche te ha dejado algo. Ábrelo mañana por la mañana." },
  hu: { title: "Új emlék az égboltodon", body: "Valaki a mai estéből hagyott neked valamit. Holnap reggel nyisd meg." },
};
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
  if (!body.id && !body.encounter) return new Response("no id", { status: 400 });
  webpush.setVapidDetails(s.vapid_subject || "mailto:hello@streetdare.com", s.vapid_public, s.vapid_private);

  // a new memory: the scanner sent their goodbye (name, message, photos). What's in it stays a surprise for the morning.
  if (body.encounter) {
    const { data: en } = await sb.from("encounters").select("id, shirt_id, owner_id, scanner_id, goodbye, hidden").eq("id", body.encounter).maybeSingle();
    if (!en || en.goodbye !== "sent" || en.hidden) return Response.json({ sent: 0, skipped: "not a sent memory" });
    let owner = en.owner_id as string | null;
    if (!owner && en.shirt_id) { const { data: sh } = await sb.from("shirts").select("owner_id").eq("id", en.shirt_id).maybeSingle(); owner = sh?.owner_id ?? null; }
    if (!owner) return Response.json({ sent: 0, skipped: "shirt has no owner" });
    if (en.scanner_id && en.scanner_id === owner) return Response.json({ sent: 0, skipped: "own shirt" });
    const { data: pr } = await sb.from("profiles").select("lang").eq("id", owner).maybeSingle();
    const w = M[lang(pr?.lang)];
    return Response.json(await push(owner, { title: w.title, body: w.body, tag: `memory-${en.id}`, url: "/nights/" }, 6 * 3600));
  }

  const { data: ev } = await sb.from("play_events").select("id, event, shirt_id, device_id, created_at").eq("id", body.id).maybeSingle();
  if (!ev || !ev.shirt_id || (ev.event !== "scan" && ev.event !== "show")) return Response.json({ sent: 0, skipped: "not a scan" });

  // someone tapped "I'm in, show {name}": they're walking over. Once per phone per 10 minutes.
  if (ev.event === "show") {
    const { data: sh } = await sb.from("shirts").select("id, owner_id").eq("id", ev.shirt_id).maybeSingle();
    if (!sh?.owner_id) return Response.json({ sent: 0, skipped: "shirt has no owner" });
    const { data: prev } = await sb.from("play_events").select("id, device_id, created_at")
      .eq("shirt_id", ev.shirt_id).eq("event", "show").gte("created_at", new Date(+new Date(ev.created_at) - 10 * 60e3).toISOString()).lte("created_at", ev.created_at).neq("id", ev.id);
    const p = prev ?? [];
    if (ev.device_id && p.some((x) => x.device_id === ev.device_id)) return Response.json({ sent: 0, skipped: "same phone again" });
    if (p.some((x) => +new Date(ev.created_at) - +new Date(x.created_at) < 20e3)) return Response.json({ sent: 0, skipped: "too soon" });
    const { data: pr } = await sb.from("profiles").select("lang").eq("id", sh.owner_id).maybeSingle();
    const w = W[lang(pr?.lang)];
    return Response.json(await push(sh.owner_id, { title: w.title, body: w.body, tag: `way-${sh.id}`, url: "/nights/" }, 600));
  }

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

  const { data: prof } = await sb.from("profiles").select("lang").eq("id", shirt.owner_id).maybeSingle();
  const w = T[lang(prof?.lang)];
  const people = new Set([...r.filter((x) => +new Date(x.created_at) <= at).map((x) => x.device_id), ev.device_id]).size;
  return Response.json(await push(shirt.owner_id, {
    title: w.title,
    body: people > 1 ? w.more.replace("{n}", String(people)) : w.first,
    tag: `scan-${shirt.id}`,
    url: "/nights/",
  }, 900));
});

// send one push to every phone the owner turned notifications on for; forget phones that are gone
async function push(owner: string, msg: Record<string, string>, ttl: number) {
  const { data: subs } = await sb.from("push_subs").select("id, endpoint, p256dh, auth").eq("profile_id", owner);
  if (!subs?.length) return { sent: 0, skipped: "owner has no notifications on" };
  const payload = JSON.stringify(msg);
  let sent = 0;
  const dead: string[] = [];
  await Promise.all(subs.map(async (sub) => {
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload, { TTL: ttl, urgency: "high" });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) dead.push(sub.id);
    }
  }));
  if (dead.length) await sb.from("push_subs").delete().in("id", dead);
  return { sent, dropped: dead.length };
}
