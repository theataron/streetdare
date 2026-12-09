// STREETDARE emails sent by the mailer function: welcome + shirt claimed.
// 30 Nov 2026 redesign: same look as the site (see ./layout.ts), English only (Aron, 30 Nov).
// The lang argument is kept so callers don't change, but every email is in English.
import { box, button, codeBox, esc, h1, kicker, p, page, sign, stars, strip, MUTE, YEL, INK } from "./layout.ts";

export type L = "en" | "es" | "hu";
export const LANGS: L[] = ["en", "es", "hu"];
export const pickLang = (_x: unknown): L => "en";
export type Mail = { subject: string; html: string; text: string };

export function welcome(_lang: L, v: { name: string; optedIn: boolean }): Mail {
  const name = esc((v.name || "").trim().split(/\s+/)[0]);
  const list = v.optedIn
    ? box(p("<b>You’re already on our list ✓</b> so you won’t miss the launch or the Founders’ price.", INK, 15, 0, 0), YEL) +
      button("https://streetdare.com/me/", "Open your profile")
    : box(`<p style="margin:0 0 4px;font:400 19px/1.2 'Caprasimo','Arial Black',Arial,sans-serif;color:${INK}">Get the Founders’ price</p>` +
        p("It goes to people on our list. We’ll only write about the launch, new decks and events.", INK, 14, 4, 0) +
        button("https://streetdare.com/me/#emails", "Put me on the list"), YEL);
  const card = kicker("Welcome 👋") + h1(name ? `You just made the first step, ${name}` : "You just made the first step") +
    p("Creating an account is small, but it’s exactly what STREETDARE is about: saying yes before you overthink it.") +
    p("<b>STREETDARE is a shirt with your own QR code on the back.</b> Whoever scans it gets a dare to do with you, so talking to a stranger stops being awkward and starts being fun.") +
    p("Where we are right now:", INK, 15, 6, 8, 700) +
    stars(["The first shirts are being made, each one to order.",
      "No shirt yet? Play tonight with friends with a <b>Shirtless Pass</b>.",
      "More decks are on the way: Street for the daytime, plus Erasmus and Festival."]) +
    list + sign();
  const html = page(card, "You’re getting this one-time email because you just created a STREETDARE account. Questions? Just reply.", "Saying yes before you overthink it.");
  return { subject: "You just made the first step 🔥", html, text: strip(html) };
}

export function claimed(_lang: L, v: { name: string; shirt: string; code: string }): Mail {
  const name = esc((v.name || "").trim().split(/\s+/)[0]);
  const card = kicker("It’s official 🎉") + h1(name ? `Your shirt is yours, ${name}` : "Your shirt is yours") +
    p("Your shirt is linked to your account. Whoever scans the QR on your back now sees your name and gets a dare to do with you.") +
    codeBox("Your dare code", esc(v.code || "····"), [
      "When you both say yes to a dare, tell it to the person who scanned you. That makes the dare count.",
      "<b>You can change it any time in your profile.</b>"]) +
    p("Get it ready for its first night:", INK, 15, 18, 8, 700) +
    stars(["<b>Add a picture</b> so people know they found the right person.",
      "<b>Add dares of your own.</b> They’re mixed into your deck when someone scans you.",
      "<b>Add your Instagram</b>, shown only after a dare you did together."]) +
    button("https://streetdare.com/me/", "Set up your shirt") +
    p("You can always say no to a dare, no explanation needed. Have an amazing first night 🙌", MUTE, 14, 14, 0, 400, "center") + sign();
  const html = page(card, "You’re getting this because a STREETDARE shirt was linked to your account. Not you? Reply to this email.", "Your dare code is inside.");
  return { subject: "Your shirt is officially yours 🎉", html, text: strip(html) };
}
