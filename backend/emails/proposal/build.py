# Proposed STREETDARE email system (30 Nov 2026). One layout for every email, same look as the site:
# cream page, ink-bordered card with a hard shadow, logo wordmark, Caprasimo headline (Arial Black fallback),
# red pill button, fat yellow star bullets. Email-safe: tables + inline styles only.
import html as H, json, os
IMG = "https://streetdare.com/img/"
INK, RED, CREAM, CARD, BLUSH, YEL, MUTE = "#1b1412", "#e20000", "#fbf8ef", "#fffdf7", "#f6ddd3", "#ffc531", "#6f625c"
HEAD = "'Caprasimo','Arial Black',Arial,sans-serif"
BODY = "Arial,Helvetica,sans-serif"

def p(t, color=INK, size=16, mt=0, mb=14, weight=400, align="left"):
    return f'<p style="margin:{mt}px 0 {mb}px;font:{weight} {size}px/1.55 {BODY};color:{color};text-align:{align}">{t}</p>'

def kicker(t, color=RED):
    return f'<p style="margin:0 0 8px;font:700 12px/1 {BODY};letter-spacing:1.5px;text-transform:uppercase;color:{color}">{t}</p>'

def h1(t, color=INK, size=30):
    return f'<h1 style="margin:0 0 14px;font-family:{HEAD};font-weight:400;font-size:{size}px;line-height:1.1;color:{color}">{t}</h1>'

def button(href, label, bg=RED, fg="#ffffff"):
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px auto 6px"><tr>'
            f'<td style="background:{bg};border:2.5px solid {INK};border-right-width:5px;border-bottom-width:5px;border-radius:99px">'
            f'<a href="{href}" style="display:inline-block;padding:14px 30px;font:700 17px/1 {BODY};color:{fg};text-decoration:none">{label}</a></td></tr></table>')

def stars(items):
    rows = "".join(f'<tr><td valign="top" style="width:30px;padding:2px 0 12px"><img src="{IMG}email-star.png" width="20" height="20" alt="★" style="display:block"></td>'
                   f'<td style="padding:0 0 12px;font:15px/1.5 {BODY};color:{INK}">{i}</td></tr>' for i in items)
    return f'<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:4px 0 6px">{rows}</table>'

def box(inner, bg=BLUSH, dashed=False):
    b = f"2px dashed {RED}" if dashed else f"2px solid {INK}"
    return f'<div style="background:{bg};border:{b};border-radius:16px;padding:16px 18px;margin:16px 0 4px">{inner}</div>'

from PIL import Image as _I
def sticker(k):
    w, h = _I.open(f"/home/claude/streetdare/img/email-st-{k}.png").size
    return f'<img src="{IMG}email-st-{k}.png" width="{w//2}" height="{h//2}" alt="" style="display:block;margin:-8px 0 6px -10px;width:{w//2}px;height:auto;border:0">'

def ticket(dare, note):
    # the "something extra": a tear-off dare ticket at the end of every email
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:26px 0 4px;background:{YEL};border:2.5px dashed {INK};border-radius:18px">'
            f'<tr><td valign="middle" align="center" style="width:74px;background:{CARD};border-right:2.5px dashed {INK};border-radius:16px 0 0 16px;padding:14px 6px"><img src="{IMG}email-star.png" width="44" height="44" alt="" style="display:block;border:0"></td>'
            f'<td style="padding:14px 16px 15px"><p style="margin:0 0 6px;font:700 11px/1 {BODY};letter-spacing:1.5px;text-transform:uppercase;color:{INK}">Dare of the week</p>'
            f'<p style="margin:0 0 8px;font:400 19px/1.25 {HEAD};color:{INK}">{dare}</p>'
            f'<p style="margin:0;font:13px/1.45 {BODY};color:{INK}">{note}</p></td></tr></table>')

def sign(name="Aron", role="Founder, STREETDARE"):
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr>'
            f'<td style="width:44px"><div style="width:38px;height:38px;border-radius:50%;background:{RED};border:2px solid {INK};color:#fff;font:400 18px/38px {HEAD};text-align:center">{name[0]}</div></td>'
            f'<td style="padding-left:10px;font:15px/1.35 {BODY};color:{INK}"><b>{name}</b><br><span style="color:{MUTE};font-size:13px">{role}</span></td></tr></table>')

def page(card, foot, pre=""):
    return f'''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only">
<link href="https://streetdare.com/fonts/caprasimo.woff2" rel="preload" as="font">
<style>@font-face{{font-family:'Caprasimo';src:url(https://streetdare.com/fonts/caprasimo.woff2) format('woff2')}}</style></head>
<body style="margin:0;padding:0;background:{CREAM}">
<div style="display:none;max-height:0;overflow:hidden">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{CREAM}"><tr><td align="center" style="padding:26px 14px 30px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px">
<tr><td align="center" style="padding:0 0 18px"><a href="https://streetdare.com"><img src="{IMG}email-logo.png" width="190" alt="STREETDARE" style="display:block;border:0;width:190px;height:auto"></a></td></tr>
<tr><td style="background:{CARD};border:2.5px solid {INK};border-right-width:6px;border-bottom-width:6px;border-radius:22px;padding:28px 24px 26px">{card}</td></tr>
<tr><td align="center" style="padding:18px 16px 0;font:12px/1.55 {BODY};color:{MUTE}">{foot}<br><br>STREETDARE · Madrid &amp; Budapest · <a href="https://streetdare.com" style="color:{MUTE}">streetdare.com</a></td></tr>
</table></td></tr></table></body></html>'''

E = {}

# 1. login code — code only (no "Log me in" link: it opened in other browsers and logged people in the wrong place)
E["login"] = page(
    sticker("login") + h1("Here’s your code") +
    p("Type it on the page where you asked for it. It works once and expires in an hour.", MUTE, 15) +
    f'<div style="text-align:center;margin:18px 0 8px"><div style="display:inline-block;background:{BLUSH};border:2px dashed {RED};border-radius:16px;padding:16px 26px;font:700 40px/1 \'Courier New\',Courier,monospace;letter-spacing:9px;color:{INK}">482913</div></div>' +
    p("Tap and hold the code to copy it.", MUTE, 13, 8, 0, align="center") +
    f'<div style="border-top:2px dashed #e6ddd3;margin:22px 0 14px"></div>' +
    p("<b>ES</b> Tu código para entrar. Escríbelo en la página donde lo pediste.", MUTE, 13, 0, 4) +
    p("<b>HU</b> A belépőkódod. Írd be azon az oldalon, ahol kérted.", MUTE, 13, 0, 0),
    "Didn’t ask for a code? Just ignore this email, nothing happens.", "Your STREETDARE code: 482913")

# 2. welcome (account created)
E["welcome"] = page(
    sticker("welcome") + h1("You just made the first step, Luca") +
    p("Creating an account is small, but it’s exactly what STREETDARE is about: saying yes before you overthink it.") +
    p("<b>STREETDARE is a shirt with your own QR code on the back.</b> Whoever scans it gets a dare to do with you, so talking to a stranger stops being awkward and starts being fun.") +
    p("Where we are right now:", INK, 15, 6, 8, 700) +
    stars(["The first shirts are being made, each one to order.",
           "No shirt yet? Play tonight with friends with a <b>Shirtless Pass</b>.",
           "More decks are on the way: Street for the daytime, plus Erasmus and Festival."]) +
    box(f'<p style="margin:0 0 4px;font:400 19px/1.2 {HEAD};color:{INK}">Get the Founders’ price</p>' +
        p("It goes to people on our list. We’ll only write about the launch, new decks and events.", INK, 14, 4, 0) +
        button("https://streetdare.com/me/#emails", "Put me on the list"), YEL) +
    ticket("Compliment a stranger’s outfit today and ask where it’s from.", "Small step, same muscle. That’s the whole STREETDARE idea.") + sign(),
    "You’re getting this one-time email because you just created a STREETDARE account. Questions? Just reply.",
    "Saying yes before you overthink it.")

# 3. shirt claimed
E["claimed"] = page(
    sticker("claimed") + h1("Your shirt is yours, Luca") +
    p("Your shirt is linked to your account. Whoever scans the QR on your back now sees your name and gets a dare to do with you.") +
    box(f'<p style="margin:0 0 6px;font:700 12px/1 {BODY};letter-spacing:1.5px;text-transform:uppercase;color:{RED}">Your dare code</p>'
        f'<p style="margin:0;font:700 34px/1 \'Courier New\',Courier,monospace;letter-spacing:8px;color:{INK}">4821</p>' +
        p("When you both say yes to a dare, tell it to the person who scanned you. That makes the dare count.", INK, 14, 10, 6) +
        p("<b>You can change it any time</b> in your profile, for example if too many people know it.", INK, 14, 0, 0), BLUSH, True) +
    p("Get it ready for its first night:", INK, 15, 18, 8, 700) +
    stars(["<b>Add a photo</b> so people know they found the right person.",
           "<b>Add dares of your own.</b> They’re mixed into your deck when someone scans you.",
           "<b>Add your Instagram</b>, shown only after a dare you did together."]) +
    button("https://streetdare.com/me/", "Set up your shirt") +
    p("You can always say no to a dare, no explanation needed. Have an amazing first night 🙌", MUTE, 14, 14, 0, align="center") +
    ticket("Swap an item of clothing with someone and take a pic.", "Your first dare for the first night out. Reply with the photo, we’d love to see it.") + sign(),
    "You’re getting this because a STREETDARE shirt was linked to your account. Not you? Reply to this email.",
    "Your dare code is inside.")

# 4. morning recap
def tile(n, label, bg):
    return (f'<td width="33%" style="padding:4px"><div style="background:{bg};border:2px solid {INK};border-radius:16px;padding:14px 4px;text-align:center">'
            f'<div style="font:400 38px/1 {HEAD};color:{INK}">{n}</div><div style="font:700 12px/1.3 {BODY};color:{INK};margin-top:6px">{label}</div></div></td>')
E["recap"] = page(
    sticker("recap") + kicker("Saturday 29 Nov") + h1("Morning, Luca ☀️") +
    p("Here’s what your shirt did last night.", MUTE, 15) +
    f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 10px"><tr>{tile(9,"scans","#ffffff")}{tile(4,"dares done",YEL)}{tile(4,"new people",BLUSH)}</tr></table>' +
    box(f'<p style="margin:0 0 6px;font:700 12px/1 {BODY};letter-spacing:1.5px;text-transform:uppercase;color:{RED}">Your last dare</p>'
        f'<p style="margin:0;font:400 20px/1.25 {HEAD};color:{INK}">“Swap one item of clothing for the rest of the song.”</p>', "#ffffff") +
    p("📍 Scanned in Budapest", MUTE, 14, 12, 0) +
    button("https://streetdare.com/nights/", "See your night") +
    p("Wear it again this weekend and let the next stranger make the first step.", MUTE, 14, 14, 0, align="center") +
    ticket("Find someone from a country neither of you has been to and take a pic with them.", "One to try next time you’re out."),
    "You get this because you own a STREETDARE shirt. <a href='https://streetdare.com/me/#recap' style='color:#6f625c'>Turn off recaps</a>",
    "9 scans, 4 dares, 4 new people.")

# 5. waitlist welcome (Apps Script, now plain text)
E["waitlist"] = page(
    sticker("waitlist") + h1("Welcome to STREETDARE") +
    p("Most people at bars and clubs actually want to meet someone new. They just don’t know how to take the first step.") +
    p("So we made a shirt with a live QR code on the back: a stranger scans it, gets a dare, and does it with you. Easy excuse, real conversations. Starting in Madrid and Budapest.") +
    p("What happens now:", INK, 15, 6, 8, 700) +
    stars(["We write as soon as the shirts are ready to order.",
           "You get the <b>Founders’ price</b>, because you joined before launch.",
           "Now and then: new decks, features and STREETDARE nights. No daily spam."]) +
    button("https://streetdare.com/?home=1", "See what STREETDARE is") +
    ticket("Be someone’s wingman tonight: introduce a friend to someone new within 5 minutes.", "No shirt needed for this one.") + sign(),
    "Don’t want these emails? Reply “unsubscribe” and we’ll take you off the list.",
    "We’ll write once, when the shirts are ready.")

# 6. launch
E["launch"] = page(
    sticker("launch") + h1("STREETDARE is live") +
    p("Thanks for being here from the very beginning. Our made-to-order shirts are officially out: your own QR code, your own dares, and stats from your nights.") +
    box(f'<p style="margin:0 0 6px;font:700 12px/1 {BODY};letter-spacing:1.5px;text-transform:uppercase;color:{RED}">Your Founders’ price code</p>'
        f'<p style="margin:0;font:700 30px/1 \'Courier New\',Courier,monospace;letter-spacing:5px;color:{INK}">FOUNDER-7Q2K</p>' +
        p("Use it at checkout. It’s yours for 1 week.", INK, 14, 10, 0), BLUSH, True) +
    button("https://streetdare.com/#shop", "Get your shirt") +
    p("We ship to Spain and Hungary first. Somewhere else? You’re still on the list, and you’ll hear from us first.", MUTE, 14, 14, 0, align="center") + sign(),
    "You’re getting this because you joined the STREETDARE list. Reply “unsubscribe” to leave it.",
    "Your Founders’ price is waiting.")

# 7. not in your country yet
E["notyet"] = page(
    sticker("notyet") + h1("We haven’t forgotten Germany") +
    p("Today our first shirts go live in Spain and Hungary. We can’t ship to Germany yet, and I didn’t want you to find that out at checkout.") +
    box(p("<b>You stay on the list.</b> You’ll be among the first to know when we ship to Germany, and your Founders’ price will wait for you.", INK, 15, 0, 0), YEL) +
    p("Questions? Just reply. I read every email.", MUTE, 15, 16, 0) +
    ticket("Be someone’s wingman this weekend: introduce a friend to someone new.", "Practice for when the shirts reach you.") + sign(),
    "You’re getting this because you joined the STREETDARE list. Reply “unsubscribe” to leave it.",
    "Your Founders’ price will wait for you.")

# 8. internal: contact form + wall report (to Aron)
def internal(k, title, meta, body, action):
    return page(kicker(k) + h1(title, INK, 24) + p(meta, MUTE, 13) +
                f'<div style="background:{CREAM};border:2px solid {INK};border-radius:14px;padding:14px 16px;font:15px/1.55 {BODY};color:{INK};white-space:pre-wrap">{body}</div>' +
                p(action, MUTE, 13, 14, 0), "Internal email, only sent to you.", title)
E["contact"] = internal("Contact form · Collaboration", "Message from Marta", "marta@example.com · language ES · 30 Nov, 18:42",
                        "Hola! We run a bar in Malasaña and would love to host a STREETDARE night…", "Hit Reply to answer Marta directly.")
E["report"] = internal("Wall report · 2 of 3", "Someone reported a wall message", "Posted 30 Nov, 01:12 · @someone",
                       "“example of the reported message”", "It hides itself at 3 reports. To hide it now, open the Wall tab in the Sheet (row 42).")

os.makedirs("/tmp/em/new", exist_ok=True)
for k, v in E.items(): open(f"/tmp/em/new/{k}.html", "w").write(v)
print(list(E))
