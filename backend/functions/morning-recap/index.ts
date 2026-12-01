// STREETDARE morning recap: the day after a night out, each shirt owner gets
// "Last night: 9 scans, 4 dares, 4 new people 🔥".
// Runs every day from pg_cron (see backend/SETUP.md). Needs the secret RESEND_API_KEY.
// Body {} = normal daily run (last 24 h, owners with recap_opt_in).
// Body {"test_shirt":"aron","days":7} = send one test email for that shirt.
import { createClient } from "npm:@supabase/supabase-js@2";
import { BLUSH, INK, MUTE, YEL, box, button, h1, kicker, p, page, quote, sign, tile } from "./layout.ts";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";

type L = "en" | "es" | "hu";
const T: Record<L, Record<string, string>> = {
  en: {
    subj: "Last night: {s}, {d} 🔥", hi: "Morning, {name} ☀️", intro: "Here’s what your STREETDARE shirt did last night.",
    scans: "scans", dares: "dares done", people: "new people", scan1: "scan", dare1: "dare done", person1: "new person", s1: "scan", d1: "dare", sN: "scans", dN: "dares", top: "Your last dare", where: "Scanned in",
    share: "Screenshot this and post it 📸 The best nights deserve proof.", cta: "See your night", again: "Wear it again this weekend, and let the next stranger make the first step.",
    foot: "You get this because you own a STREETDARE shirt. Don’t want morning recaps? Switch them off in your profile.", off: "Turn off recaps",
  },
  es: {
    subj: "Anoche: {s}, {d} 🔥", hi: "Buenos días, {name} ☀️", intro: "Esto es lo que hizo tu camiseta STREETDARE anoche.",
    scans: "escaneos", dares: "retos hechos", people: "personas nuevas", scan1: "escaneo", dare1: "reto hecho", person1: "persona nueva", s1: "escaneo", d1: "reto", sN: "escaneos", dN: "retos", top: "Último reto que hiciste", where: "Escaneada en",
    share: "Hazle captura y súbela 📸 Las mejores noches merecen pruebas.", cta: "Ver tu noche", again: "Vuelve a ponértela este finde y deja que el próximo desconocido dé el primer paso.",
    foot: "Te llega porque tienes una camiseta STREETDARE. ¿No quieres estos resúmenes? Desactívalos en tu perfil.", off: "Desactivar resúmenes",
  },
  hu: {
    subj: "Tegnap este: {s}, {d} 🔥", hi: "Jó reggelt, {name} ☀️", intro: "Ezt csinálta tegnap este a STREETDARE pólód.",
    scans: "szkennelés", dares: "teljesített kihívás", people: "új ember", scan1: "szkennelés", dare1: "teljesített kihívás", person1: "új ember", s1: "szkennelés", d1: "kihívás", sN: "szkennelés", dN: "kihívás", top: "Az utolsó kihívásotok", where: "Itt szkenneltek be",
    share: "Csinálj róla képernyőképet, és posztold 📸 A legjobb esték bizonyítékot érdemelnek.", cta: "Nézd meg az estédet", again: "Vedd fel újra a hétvégén, és hagyd, hogy a következő idegen tegye meg az első lépést.",
    foot: "Azért kapod, mert van STREETDARE pólód. Nem kérsz ilyen összefoglalót? Kapcsold ki a profilodban.", off: "Összefoglalók kikapcsolása",
  },
};
// "1 dare" but "2 dares" (Hungarian keeps the singular after a number anyway)
const subject = (t: Record<string, string>, scans: number, dares: number) =>
  t.subj.replace("{s}", scans + " " + (scans === 1 ? t.s1 : t.sN)).replace("{d}", dares + " " + (dares === 1 ? t.d1 : t.dN));
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const city = (tz: string) => tz.split("/").pop()!.replace(/_/g, " ");

// 30 Nov 2026 redesign: the shared layout (./layout.ts), English only (Aron, 30 Nov).
function html(t: Record<string, string>, name: string, s: { scans: number; dares: number; people: number; top: string; places: string[] }) {
  const day = new Date(Date.now() - 12 * 3600e3).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", timeZone: "Europe/Madrid" });
  const card = kicker("Last night · " + esc(day)) + h1(esc(t.hi.replace("{name}", name))) +
    p(esc(t.intro), MUTE, 15) +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 10px"><tr>` +
    tile(s.scans, s.scans === 1 ? t.scan1 : t.scans, "red") + tile(s.dares, s.dares === 1 ? t.dare1 : t.dares, "yellow") + tile(s.people, s.people === 1 ? t.person1 : t.people, "blue") +
    `</tr></table>` +
    (s.top ? quote(esc(t.top), esc(s.top)) : "") +
    (s.places.length ? p("📍 " + esc(t.where) + " " + esc(s.places.join(", ")), MUTE, 14, 12, 0) : "") +
    button("https://streetdare.com/nights/", esc(t.cta)) +
    p(esc(t.again), MUTE, 14, 14, 0, 400, "center");
  return page(card, esc(t.foot) + ` <a href="https://streetdare.com/me/#recap" style="color:${MUTE}">${esc(t.off)}</a>`, esc(subject(t, s.scans, s.dares)));
}

// ---------- Shirtless Pass summary (30 Nov 2026) ----------
// The daily run also emails everyone in a Shirtless Pass group whose 24 hours ended since the last
// run: who won, their points and dares, what the group did, a link back to the night, and the shirt
// waitlist. Logged in email_log as kind "morning_recap" with meta.template "pass_summary" and
// meta.night (the kind list has no "pass_summary" yet), so each person gets it once per night.
type Row = { id: string; name: string; points: number; dares: number };
function passHtml(night: { id: string; name: string }, me: Row, board: Row[], dares: { text: string; who: string }[], groupDares: number, listed: boolean) {
  const winner = board[0], iWon = !!winner && winner.id === me.id && winner.points > 0;
  const first = (n: string) => esc((n || "").trim().split(/\s+/)[0] || "Someone");
  const title = !winner || winner.points === 0 ? "Your 24 hours are over" : iWon ? `You won the night, ${first(me.name)} 🏆` : `${first(winner.name)} won the night 🏆`;
  const medal = (i: number) => ["🥇", "🥈", "🥉"][i] ?? `${i + 1}.`;
  const rows = board.slice(0, 6).map((r, i) =>
    `<tr><td style="padding:9px 4px;border-top:${i ? "1px solid #eadfd4" : "0"};font:700 15px Arial,sans-serif;color:${INK};width:34px">${medal(i)}</td>` +
    `<td style="padding:9px 4px;border-top:${i ? "1px solid #eadfd4" : "0"};font:${r.id === me.id ? 700 : 400} 15px Arial,sans-serif;color:${INK}">${esc(r.name || "Player")}${r.id === me.id ? " (you)" : ""}</td>` +
    `<td align="right" style="padding:9px 4px;border-top:${i ? "1px solid #eadfd4" : "0"};font:700 15px Arial,sans-serif;color:${INK};white-space:nowrap">${r.points} pts</td></tr>`).join("");
  const done = dares.slice(0, 5).map((d) =>
    `<tr><td valign="top" style="width:30px;padding:2px 0 10px"><img src="https://streetdare.com/img/email-star.png" width="18" height="18" alt="★" style="display:block"></td>` +
    `<td style="padding:0 0 10px;font:15px/1.45 Arial,sans-serif;color:${INK}">${esc(d.text)} <span style="color:${MUTE}">· ${esc(d.who)}</span></td></tr>`).join("");
  const card = kicker("Shirtless Pass · " + esc(night.name)) + h1(title) +
    p("Your group’s 24 hours of dares are over. Here’s how it went.", MUTE, 15) +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 10px"><tr>` +
    tile(me.points, "your points", "red") + tile(me.dares, me.dares === 1 ? "dare you did" : "dares you did", "yellow") + tile(groupDares, groupDares === 1 ? "dare by the whole group" : "dares by the whole group", "blue") + `</tr></table>` +
    (rows ? box(`<p style="margin:0 0 4px;font:700 12px/1 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#e20000">Final scores</p>` +
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`, "#ffffff") : "") +
    (done ? p("What your group did:", INK, 15, 18, 8, 700) + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${done}</table>` : "") +
    button(`https://streetdare.com/pass/?n=${night.id}`, "Open your night") +
    p("The chat stays open. Photos disappear 7 days after they were taken, so save the ones you love.", MUTE, 13, 10, 0, 400, "center") +
    box(`<p style="margin:0 0 4px;font:400 20px/1.2 'Caprasimo','Arial Black',Arial,sans-serif;color:${INK}">Next time, let strangers come to you</p>` +
      p("With your own STREETDARE shirt, people scan the QR on your back and come over for a dare. No first move needed, every night out.", INK, 14, 6, 0) +
      (listed ? p("<b>You’re already on the list ✓</b> You’ll hear first when the shirts drop, with the Founders’ price.", INK, 14, 10, 0)
        : p("The first shirts are being made. Join the list and you’ll get the <b>Founders’ price</b>.", INK, 14, 10, 0) +
          button("https://streetdare.com/?home=1#join", "Join the list")), YEL) + sign();
  const subject = !winner || winner.points === 0 ? `${night.name}: your 24 hours are over` : iWon ? `You won ${night.name} 🏆` : `${first(winner.name)} won ${night.name} 🏆`;
  return { subject, html: page(card, "You’re getting this because you played a STREETDARE Shirtless Pass. Questions? Just reply.", `${me.points} points, ${me.dares} dares.`) };
}
const SAMPLE = () => passHtml({ id: "00000000-0000-4000-8000-000000000000", name: "Chaos Night" },
  { id: "a", name: "Luca", points: 14, dares: 6 },
  [{ id: "b", name: "Marta", points: 17, dares: 7 }, { id: "a", name: "Luca", points: 14, dares: 6 }, { id: "c", name: "Bence", points: 9, dares: 4 }],
  [{ text: "Mind Meld: say the same word at the same time as a stranger", who: "Marta" }, { text: "Fake wedding photo with a stranger", who: "Luca, Bence" }, { text: "Compliment relay", who: "Bence" }], 13, false);

async function passSummaries(sinceIso: string) {
  const { data: nights } = await sb.from("nights").select("id, name, ends_at, begun_at").not("begun_at", "is", null)
    .gte("ends_at", sinceIso).lte("ends_at", new Date().toISOString());
  const sent: string[] = [];
  for (const n of nights ?? []) {
    const [{ data: mem }, { data: plays }, { data: logged }] = await Promise.all([
      sb.from("night_members").select("profile_id, profiles!inner(email, name, marketing_opt_in)").eq("night_id", n.id),
      sb.from("night_plays").select("profile_id, with_ids, points, bonus, voided, dare_id, created_at").eq("night_id", n.id).eq("voided", false).order("created_at", { ascending: false }),
      sb.from("email_log").select("profile_id").eq("kind", "morning_recap").eq("meta->>night", n.id),
    ]);
    const already = new Set((logged ?? []).map((r) => r.profile_id));
    const names = new Map((mem ?? []).map((m: any) => [m.profile_id, m.profiles?.name || ""]));
    const ps = plays ?? [];
    const board: Row[] = (mem ?? []).map((m: any) => {
      const own = ps.filter((x) => x.profile_id === m.profile_id), withMe = ps.filter((x) => (x.with_ids ?? []).includes(m.profile_id));
      return { id: m.profile_id, name: names.get(m.profile_id) || "", points: own.reduce((a, x) => a + x.points + x.bonus, 0) + withMe.reduce((a, x) => a + x.points, 0), dares: own.length + withMe.length };
    }).sort((a, b) => b.points - a.points);
    const ids = [...new Set(ps.map((x) => x.dare_id).filter(Boolean))];
    const { data: dd } = ids.length ? await sb.from("pass_dares").select("id, en").in("id", ids) : { data: [] as { id: number; en: string }[] };
    const text = new Map((dd ?? []).map((d) => [d.id, d.en]));
    const firstOf = (id: string) => (names.get(id) || "Someone").trim().split(/\s+/)[0];
    const dares = ps.filter((x) => text.get(x.dare_id)).map((x) => ({ text: text.get(x.dare_id)!, who: [x.profile_id, ...(x.with_ids ?? [])].map(firstOf).join(", ") }));
    for (const m of (mem ?? []) as any[]) {
      const email = m.profiles?.email as string;
      if (!email || email.endsWith(".invalid") || already.has(m.profile_id)) continue;
      const me = board.find((b) => b.id === m.profile_id)!;
      const mail = passHtml({ id: n.id, name: n.name }, me, board, dares, ps.length, !!m.profiles?.marketing_opt_in);
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: "STREETDARE <hello@streetdare.com>", to: email, subject: mail.subject, html: mail.html }),
      });
      const rb = await r.json().catch(() => ({}));
      await sb.from("email_log").insert({ kind: "morning_recap", profile_id: m.profile_id, to_email: email, lang: "en", subject: mail.subject,
        status: r.ok ? "sent" : "failed", resend_id: r.ok ? rb.id : null, error: r.ok ? null : JSON.stringify(rb).slice(0, 300), attempts: 1,
        sent_at: r.ok ? new Date().toISOString() : null, meta: { template: "pass_summary", night: n.id, points: me.points, dares: me.dares } });
      if (r.ok) sent.push(email.replace(/(.).*@/, "$1…@"));
    }
  }
  return sent;
}

Deno.serve(async (req) => {
  const secret = req.headers.get("x-cron-secret") ?? "";
  const { data: ok } = await sb.rpc("recap_secret_ok", { p: secret });
  if (!ok) return new Response("forbidden", { status: 403 });
  if (!RESEND) return new Response("RESEND_API_KEY missing", { status: 500 });
  const body = await req.json().catch(() => ({}));
  // template preview for the admin Emails tab (sample numbers, nothing sent)
  if (body.preview && body.kind === "pass_summary") return Response.json(SAMPLE());
  if (body.preview) {
    const t = T.en;
    return Response.json({ subject: subject(t, 9, 4),
      html: html(t, "Luca", { scans: 9, dares: 4, people: 4, top: "Swap one item of clothing for the rest of the song.", places: ["Budapest"] }) });
  }
  const test: string | null = body.test_shirt ?? null;
  const hours = test ? 24 * Math.min(Number(body.days) || 7, 30) : 24;
  const since = new Date(Date.now() - hours * 3600e3).toISOString();

  let q = sb.from("shirts").select("id, owner_id, profiles!inner(email, name, lang, recap_opt_in)").not("owner_id", "is", null).eq("status", "active");
  if (test) q = q.eq("id", test);
  const { data: shirts, error } = await q;
  if (error) return new Response(error.message, { status: 500 });

  // one email per owner, adding up all their shirts
  const owners = new Map<string, { email: string; name: string; lang: L; ids: string[] }>();
  for (const s of shirts ?? []) {
    const p = (s as any).profiles;
    if (!p?.email || (!test && !p.recap_opt_in)) continue;
    const o = owners.get(s.owner_id) ?? { email: p.email, name: p.name || "", lang: "en" as L, ids: [] as string[] };
    o.ids.push(s.id); owners.set(s.owner_id, o);
  }

  const sent: string[] = [];
  for (const [ownerId, o] of owners) {
    const { data: ev } = await sb.from("play_events").select("event, device_id, dare_id, dare_text, tz, created_at")
      .in("shirt_id", o.ids).gte("created_at", since).order("created_at", { ascending: false }).limit(5000);
    const rows = ev ?? [];
    const remote = new Set(rows.filter((r) => r.event === "remote").map((r) => r.device_id));
    const real = rows.filter((r) => !remote.has(r.device_id));
    const scans = new Set(real.filter((r) => r.event === "scan").map((r) => r.device_id)).size;
    if (!scans && !test) continue;
    const dones = real.filter((r) => r.event === "done");
    const people = new Set(real.filter((r) => r.event === "accept").map((r) => r.device_id)).size;
    const places = [...new Set(real.map((r) => r.tz).filter(Boolean).map((z) => city(z as string)))].slice(0, 3);
    let top = "";
    if (dones[0]) {
      top = dones[0].dare_text ?? "";
      if (dones[0].dare_id && o.lang !== "en") {
        const { data: d } = await sb.from("dares").select("text_es, text_hu").eq("id", dones[0].dare_id).maybeSingle();
        top = (o.lang === "es" ? d?.text_es : d?.text_hu) || top;
      }
    }
    const t = T[o.lang];
    const name = o.name || "STREETDARE";
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "STREETDARE <hello@streetdare.com>", to: o.email,
        subject: subject(t, scans, dones.length),
        html: html(t, name, { scans, dares: dones.length, people, top, places }),
      }),
    });
    const rb = await r.json().catch(() => ({}));
    await sb.from("email_log").insert({ kind: test ? "test" : "morning_recap", profile_id: ownerId, to_email: o.email, shirt_id: o.ids.join(","), lang: o.lang,
      subject: subject(t, scans, dones.length), status: r.ok ? "sent" : "failed",
      resend_id: r.ok ? rb.id : null, error: r.ok ? null : JSON.stringify(rb).slice(0, 300), attempts: 1, sent_at: r.ok ? new Date().toISOString() : null,
      meta: { scans, dares: dones.length, people, ...(test ? { template: "morning_recap" } : {}) } });
    if (r.ok) sent.push(o.email.replace(/(.).*@/, "$1…@"));
  }
  // Shirtless Pass groups whose 24 hours ended since the last daily run (26 h window; email_log stops repeats)
  const passes = test ? [] : await passSummaries(new Date(Date.now() - 26 * 3600e3).toISOString());
  return new Response(JSON.stringify({ sent, passes }), { headers: { "Content-Type": "application/json" } });
});
