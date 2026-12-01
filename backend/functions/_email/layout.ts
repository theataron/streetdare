// STREETDARE email layout (30 Nov 2026 redesign). One look for every email, the same as the site:
// cream page, ink-bordered card with a hard shadow, the logo wordmark, Caprasimo headline
// (Arial Black where the font can't load, e.g. Gmail), red pill buttons, fat yellow star bullets.
// Email-safe: tables + inline styles. English only (Aron, 30 Nov).
// This file is copied next to each function's index.ts as ./layout.ts when deploying.
export const IMG = "https://streetdare.com/img/";
// Aron's profile photo (his /me avatar), shown next to the sign-off (30 Nov)
export const ARON_PIC = "https://jlnsqerwiwmbqpzzcskf.supabase.co/storage/v1/object/public/avatars/aron/1794953116528.jpg";
export const INK = "#1b1412", RED = "#e20000", CREAM = "#fbf8ef", CARD = "#fffdf7", BLUSH = "#f6ddd3", YEL = "#ffc531", MUTE = "#6f625c";
const HEAD = "'Caprasimo','Arial Black',Arial,sans-serif";
const BODY = "Arial,Helvetica,sans-serif";

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

export const p = (t: string, color = INK, size = 16, mt = 0, mb = 14, weight = 400, align = "left") =>
  `<p style="margin:${mt}px 0 ${mb}px;font:${weight} ${size}px/1.55 ${BODY};color:${color};text-align:${align}">${t}</p>`;

export const kicker = (t: string, color = RED) =>
  `<p style="margin:0 0 8px;font:700 12px/1 ${BODY};letter-spacing:1.5px;text-transform:uppercase;color:${color}">${t}</p>`;

export const h1 = (t: string, color = INK, size = 30) =>
  `<h1 style="margin:0 0 14px;font-family:${HEAD};font-weight:400;font-size:${size}px;line-height:1.1;color:${color}">${t}</h1>`;

export const button = (href: string, label: string, bg = RED, fg = "#ffffff") =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px auto 6px"><tr>` +
  `<td style="background:${bg};border:2.5px solid ${INK};border-right-width:5px;border-bottom-width:5px;border-radius:99px">` +
  `<a href="${href}" style="display:inline-block;padding:14px 30px;font:700 17px/1 ${BODY};color:${fg};text-decoration:none">${label}</a></td></tr></table>`;

export const stars = (items: string[]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:4px 0 6px">` +
  items.map((i) => `<tr><td valign="top" style="width:30px;padding:2px 0 12px"><img src="${IMG}email-star.png" width="20" height="20" alt="★" style="display:block"></td>` +
    `<td style="padding:0 0 12px;font:15px/1.5 ${BODY};color:${INK}">${i}</td></tr>`).join("") + `</table>`;

export const box = (inner: string, bg = BLUSH, dashed = false) =>
  `<div style="background:${bg};border:${dashed ? `2px dashed ${RED}` : `2px solid ${INK}`};border-radius:16px;padding:16px 18px;margin:16px 0 4px">${inner}</div>`;

export const codeBox = (label: string, code: string, notes: string[], size = 34) =>
  box(`<p style="margin:0 0 6px;font:700 12px/1 ${BODY};letter-spacing:1.5px;text-transform:uppercase;color:${RED}">${label}</p>` +
    `<p style="margin:0;font:700 ${size}px/1 'Courier New',Courier,monospace;letter-spacing:6px;color:${INK}">${code}</p>` +
    notes.map((n, i) => p(n, INK, 14, i ? 0 : 10, i === notes.length - 1 ? 0 : 6)).join(""), BLUSH, true);

export const sign = (name = "Aron", role = "Founder, STREETDARE") =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr>` +
  `<td style="width:52px"><img src="${ARON_PIC}" width="44" height="44" alt="${name}" style="display:block;width:44px;height:44px;border-radius:50%;border:2px solid ${INK};object-fit:cover"></td>` +
  `<td style="padding-left:10px;font:15px/1.35 ${BODY};color:${INK}"><b>${name}</b><br><span style="color:${MUTE};font-size:13px">${role}</span></td></tr></table>`;

// Stat in a big fat star (1 Dec, Aron: the boxes looked cheap). The star is a background image so the
// number sits on it; clients without background images (Outlook desktop) just show the number.
// star: "red" | "yellow" | "blue" (1 Dec: red, yellow, blue). Numbers are white on red and blue.
export const tile = (n: number, label: string, star = "yellow") => {
  const src = `${IMG}email-statstar-${star}.png`, fg = star === "yellow" ? INK : "#ffffff";
  return `<td width="33%" align="center" valign="top" style="padding:4px 2px">` +
    `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>` +
    `<td width="112" height="102" align="center" valign="middle" background="${src}" style="width:112px;height:102px;background-image:url(${src});background-size:112px 112px;background-repeat:no-repeat;background-position:center;padding-top:10px;font:400 34px/1 ${HEAD};color:${fg}">${n}</td>` +
    `</tr></table><div style="font:700 13px/1.3 ${BODY};color:${INK};margin-top:4px">${esc(label)}</div></td>`;
};

export const quote = (label: string, text: string) =>
  box(`<p style="margin:0 0 6px;font:700 12px/1 ${BODY};letter-spacing:1.5px;text-transform:uppercase;color:${RED}">${label}</p>` +
    `<p style="margin:0;font:400 20px/1.25 ${HEAD};color:${INK}">“${text}”</p>`, "#ffffff");

export const pre = (t: string) =>
  `<div style="background:${CREAM};border:2px solid ${INK};border-radius:14px;padding:14px 16px;font:15px/1.55 ${BODY};color:${INK};white-space:pre-wrap">${t}</div>`;

export function page(card: string, foot: string, preheader = "") {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only">
<style>@font-face{font-family:'Caprasimo';src:url(https://streetdare.com/fonts/caprasimo.woff2) format('woff2')}</style></head>
<body style="margin:0;padding:0;background:${CREAM}">
<div style="display:none;max-height:0;overflow:hidden">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM}"><tr><td align="center" style="padding:26px 14px 30px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px">
<tr><td align="center" style="padding:0 0 18px"><a href="https://streetdare.com"><img src="${IMG}email-logo.png" width="190" alt="STREETDARE" style="display:block;border:0;width:190px;height:auto"></a></td></tr>
<tr><td style="background:${CARD};border:2.5px solid ${INK};border-right-width:6px;border-bottom-width:6px;border-radius:22px;padding:28px 24px 26px">${card}</td></tr>
<tr><td align="center" style="padding:18px 16px 0;font:12px/1.55 ${BODY};color:${MUTE}">${foot}<br><br>STREETDARE · Madrid &amp; Budapest · <a href="https://streetdare.com" style="color:${MUTE}">streetdare.com</a></td></tr>
</table></td></tr></table></body></html>`;
}

export const strip = (h: string) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<div style="display:none[\s\S]*?<\/div>/, "")
  .replace(/<br>/g, "\n").replace(/<\/(p|li|h1|div|tr)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
  .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
