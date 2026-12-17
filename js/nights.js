/* ===== STREETDARE - your nights =====
   Shirt owners: their home (live view during a night, last night, stats, the nights list) and
   a timeline per night. Scanners who saved an encounter: their own memories. Everyone: their
   Shirtless Pass nights. Data comes from owner_home(), my_encounters() and my_nights(). */
import { sb, getSession, lang, setLang, esc } from './sb.js?v=6';
const $ = id => document.getElementById(id);
let L = lang();

const T = {
  en:{ loginH:'Your nights', loginP:'Log in to see your STREETDARE nights: the dares you did, the pictures and the messages people left you.', loginBtn:'Log in',
       hey:'Hey {n}', live:'LIVE NOW', since:'Your shirt has been out since {t} · {deck}', party:'Party Deck', yourCode:'Your dare code', showCode:'Show the code', hideCode:'Hide the code', codeTap:'Tap the eye to see it.',
       codeP:'Tell it to the person you just said yes to.', people:'new people met', dares:'dares done', scans:'scans tonight', igSoFar:'{n} clicks on your Instagram so far', igSoFar1:'1 click on your Instagram so far',
       justNow:'Just now · {t}', sealed:'{n} messages waiting for you', sealed1:'1 message waiting for you', sealedP:'They open tomorrow morning. No peeking.',
       soFar:'Tonight so far', started:'{t} · Your night started with the first scan', openTonight:'Open tonight’s timeline →', fullTomorrow:'Your full night lands here tomorrow',
       fullTomorrowP:'With every picture, answer and message, ready to share.',
       lastNight:'Your last night', openNight:'Open the night →', share:'Share this night', pickH:'Pick your pictures', pickP:'Choose up to 4 for the picture. Tap a picture to add or remove it.', pickGo:'Make the picture', pickN:'{n} of 4 chosen', pickNone:'No pictures, just the night', igClicks:'clicks on your Instagram', messages:'messages', msgFor:'{n} messages for you',
       statsH:'Your STREETDARE so far', statsP:'Since your first scan', peopleMet:'people met', peopleMetP:'who did a dare with you and typed your code',
       daresShirt:'dares done with your shirt', scansAll:'scans', msgsAll:'messages received', bestNight:'Best night', bestP:'{d} · {n} dares, your most so far',
       shirtless:'Shirtless dares, counted apart',
       goingH:'Going out tonight?', goingP:'Check if your shirt is ready before you leave.', deck:'Active deck', photo:'Profile picture', photoOk:'Set ✓', photoAdd:'Add it →',
       skyH:'Your sky', skyP:'Every night out lights a new star. Swipe back in time and tap one.', skyList:'See all nights as a list', skyNext:'your next night', skyOpen:'Open this night', skyFeed:'Open the Group Feed', skyBack:'Back to the sky', skyShirt:'Shirt night', skyPass:'Shirtless Pass', skyLegend:'Bigger = more people', skyLast:'Last night',
       nightsH:'Your nights', nightsEmpty:'No nights yet. Wear your shirt out and your first night shows up here.', passTag:'Shirtless night', openFeed:'Open the Group Feed →',
       pm:'{p} people met · {d} dares', launch:'During the launch phase, Aron and the STREETDARE team can see your timeline too.',
       back:'← Home', rename:'Rename', renameQ:'Name this night', done:'Done together ✓', ownDare:'Your own dare', partyTag:'Party Deck', streetTag:'Street Deck', devilTag:'Wild mode',
       photoDare:'picture dare', private:'What happened here stays between you two.', someone:'Someone', youWon:'You won', theyWon:'{n} won', bothWon:'You both won', noneWon:'Nobody won this one',
       msgTomorrow:'Message for tomorrow', sealedOne:'A message is waiting for you. It opens tomorrow morning.', noMsg:'{n} said goodbye without leaving a message.',
       addNote:'Add a note', addPhoto:'Add a picture', notePh:'What do you want to remember?', save:'Save', noteSaved:'Saved', photoUp:'Uploading…',
       hide:'Remove this moment', hideQ:'Remove this encounter from your timeline? You can’t undo this.',
       plainDare:'A dare done together', earlier:'Before memories existed, so only the dare is saved.',
       tooGood:'Too good to keep to yourself', tooGoodP:'We turn this night into a Story image for your Instagram.',
       tagTip:'Tag @street.dare so we can repost you.', shTitle:'Your picture is ready', shS1:'Press and hold the picture, then tap “Save image”.', shS2:'Open Instagram (or any app you like) and post it from your photos.', shS3:'Tag @street.dare so we can repost you.', shShow:'Show my picture', shClose:'Close', shHint:'Press and hold the picture, then tap “Save image”.', shareFail:'Saved the image. Post it as a Story from your photos.',
       welcome:'Welcome, {n}', firstMem:'Your first STREETDARE memory', youAnd:'You and {n}', youTold:'You told {n}: “{m}”', seeNights:'See it in your nights ↓',
       theDare:'The dare you did together', follow:'Follow @{ig}',
       passK:'Shirtless Pass 🎟️', passH:'Wanna keep playing with your friends tonight?', passP:'With a Shirtless Pass your group gets its own dares for 24 hours: you go up to strangers, collect points and see who wins the night. Everything lands in your nights, like this one. Text Aron on WhatsApp and he sends your group the code.', passBtn:'Text Aron! 💬',
       shirtH:'Want your own shirt?', shirtP:'Then strangers come to you, and every night leaves you memories like this one.', shirtBtn:'Tell me more', backFriends:'Back to my friends',
       memH:'Your memories', memEmpty:'Nothing here yet. Scan a STREETDARE shirt, do a dare and save the encounter.', peopleThrough:'people met through STREETDARE',
       nightOut:'{w} night out', afternoon:'{w} afternoon', day:'{w}', err:'Something went wrong. Try again.', adminH:'Timelines (admin)', adminP:'Every encounter on every shirt, newest first. Only visible to admins.' },
  es:{ loginH:'Tus noches', loginP:'Entra para ver tus noches STREETDARE: los retos que hiciste, las fotos y los mensajes que te dejaron.', loginBtn:'Entrar',
       hey:'Hola, {n}', live:'EN DIRECTO', since:'Tu camiseta está fuera desde las {t} · {deck}', party:'Party Deck', yourCode:'Tu código de reto', showCode:'Mostrar el código', hideCode:'Ocultar el código', codeTap:'Toca el ojo para verlo.',
       codeP:'Díselo a quien le acabas de decir que sí.', people:'personas nuevas', dares:'retos hechos', scans:'escaneos esta noche', igSoFar:'{n} clics en tu Instagram por ahora',
       justNow:'Ahora mismo · {t}', sealed:'{n} mensajes te esperan', sealed1:'1 mensaje te espera', sealedP:'Se abren mañana por la mañana. Nada de espiar.',
       soFar:'Esta noche hasta ahora', started:'{t} · Tu noche empezó con el primer escaneo', openTonight:'Abrir la línea de esta noche →', fullTomorrow:'Mañana tendrás aquí tu noche entera',
       fullTomorrowP:'Con cada foto, respuesta y mensaje, lista para compartir.',
       lastNight:'Tu última noche', openNight:'Abrir la noche →', share:'Compartir esta noche', pickH:'Elige tus fotos', pickP:'Elige hasta 4 para la imagen. Toca una foto para añadirla o quitarla.', pickGo:'Crear la imagen', pickN:'{n} de 4 elegidas', pickNone:'Sin fotos, solo la noche', igClicks:'clics en tu Instagram', messages:'mensajes', msgFor:'{n} mensajes para ti',
       statsH:'Tu STREETDARE hasta ahora', statsP:'Desde tu primer escaneo', peopleMet:'personas conocidas', peopleMetP:'que hicieron un reto contigo y escribieron tu código',
       daresShirt:'retos hechos con tu camiseta', scansAll:'escaneos', msgsAll:'mensajes recibidos', bestNight:'Mejor noche', bestP:'{d} · {n} retos, tu récord',
       shirtless:'Retos Shirtless, contados aparte',
       goingH:'¿Sales esta noche?', goingP:'Comprueba si tu camiseta está lista antes de salir.', deck:'Baraja activa', photo:'Foto de perfil', photoOk:'Puesta ✓', photoAdd:'Añádela →',
       skyH:'Tu cielo', skyP:'Cada noche que sales enciende una estrella. Desliza hacia atrás en el tiempo y toca una.', skyList:'Ver todas las noches en lista', skyNext:'tu próxima noche', skyOpen:'Abrir esta noche', skyFeed:'Abrir el Group Feed', skyBack:'Volver al cielo', skyShirt:'Noche con camiseta', skyPass:'Shirtless Pass', skyLegend:'Más grande = más gente', skyLast:'Anoche',
       nightsH:'Tus noches', nightsEmpty:'Todavía no hay noches. Sal con tu camiseta y aquí aparecerá la primera.', passTag:'Noche Shirtless', openFeed:'Abrir el Group Feed →',
       pm:'{p} personas · {d} retos', launch:'Durante la fase de lanzamiento, Aron y el equipo de STREETDARE también pueden ver tu línea de tiempo.',
       back:'← Inicio', rename:'Renombrar', renameQ:'Ponle nombre a esta noche', done:'Hecho juntos ✓', ownDare:'Tu propio reto', partyTag:'Party Deck', streetTag:'Street Deck', devilTag:'Modo Salvaje',
       photoDare:'reto con foto', private:'Lo que pasó aquí queda entre vosotros dos.', someone:'Alguien', youWon:'Ganaste tú', theyWon:'Ganó {n}', bothWon:'Ganasteis los dos', noneWon:'Esta vez no ganó nadie',
       msgTomorrow:'Mensaje para mañana', sealedOne:'Te espera un mensaje. Se abre mañana por la mañana.', noMsg:'{n} se despidió sin dejar mensaje.',
       addNote:'Añadir una nota', addPhoto:'Añadir una foto', notePh:'¿Qué quieres recordar?', save:'Guardar', noteSaved:'Guardado', photoUp:'Subiendo…',
       hide:'Quitar este momento', hideQ:'¿Quitar este encuentro de tu línea de tiempo? No se puede deshacer.',
       plainDare:'Un reto hecho juntos', earlier:'De antes de que existieran los recuerdos, así que solo se guardó el reto.',
       tooGood:'Demasiado bueno para quedártelo', tooGoodP:'Convertimos esta noche en una imagen para tu historia de Instagram.',
       tagTip:'Etiqueta a @street.dare para que te compartamos.', shTitle:'Tu imagen está lista', shS1:'Mantén pulsada la imagen y toca “Guardar imagen”.', shS2:'Abre Instagram (o la app que quieras) y súbela desde tus fotos.', shS3:'Etiqueta a @street.dare para que te compartamos.', shShow:'Ver mi imagen', shClose:'Cerrar', shHint:'Mantén pulsada la imagen y toca “Guardar imagen”.', shareFail:'Imagen guardada. Súbela como historia desde tus fotos.',
       welcome:'Hola, {n}', firstMem:'Tu primer recuerdo STREETDARE', youAnd:'Tú y {n}', youTold:'Le dijiste a {n}: “{m}”', seeNights:'Míralo en tus noches ↓',
       theDare:'El reto que hicisteis juntos', follow:'Sigue a @{ig}',
       passK:'Shirtless Pass 🎟️', passH:'¿Quieres seguir jugando esta noche con tus amigos?', passP:'Con un Shirtless Pass tu grupo tiene sus propios retos durante 24 horas: os acercáis a desconocidos, sumáis puntos y veis quién gana la noche. Todo acaba en tus noches, como esta. Escríbele a Aron por WhatsApp y te manda el código para tu grupo.', passBtn:'¡Escríbele a Aron! 💬',
       shirtH:'¿Quieres tu propia camiseta?', shirtP:'Así es la gente quien viene a ti, y cada noche te deja recuerdos como este.', shirtBtn:'Cuéntame más', backFriends:'Volver con mis amigos',
       memH:'Tus recuerdos', memEmpty:'Aquí aún no hay nada. Escanea una camiseta STREETDARE, haz un reto y guarda el encuentro.', peopleThrough:'personas conocidas con STREETDARE',
       nightOut:'{w} de fiesta', afternoon:'{w} por la tarde', day:'{w}', err:'Algo ha fallado. Inténtalo otra vez.', adminH:'Líneas de tiempo (admin)', adminP:'Todos los encuentros de todas las camisetas, los más nuevos primero. Solo lo ven los admins.' },
  hu:{ loginH:'Az estéid', loginP:'Lépj be, és lásd a STREETDARE estéidet: a kihívásokat, a fotókat és az üzeneteket, amiket neked hagytak.', loginBtn:'Belépés',
       hey:'Szia, {n}', live:'ÉLŐ', since:'A pólód {t} óta kint van · {deck}', party:'Party Deck', yourCode:'A kihíváskódod', showCode:'Kód mutatása', hideCode:'Kód elrejtése', codeTap:'Koppints a szemre, hogy lásd.',
       codeP:'Mondd meg annak, akinek most mondtál igent.', people:'új ember', dares:'kihívás', scans:'szkennelés ma este', igSoFar:'{n} kattintás az Instagramodra eddig',
       justNow:'Épp most · {t}', sealed:'{n} üzenet vár rád', sealed1:'1 üzenet vár rád', sealedP:'Holnap reggel nyílnak meg. Nincs leskelődés.',
       soFar:'A mai este eddig', started:'{t} · Az estéd az első szkenneléssel kezdődött', openTonight:'A mai este idővonala →', fullTomorrow:'Holnap itt lesz az egész estéd',
       fullTomorrowP:'Minden fotóval, válasszal és üzenettel, megosztásra készen.',
       lastNight:'Az utolsó estéd', openNight:'Az este megnyitása →', share:'Este megosztása', pickH:'Válaszd ki a fotóidat', pickP:'Legfeljebb 4-et választhatsz a képhez. Koppints egy fotóra, hogy hozzáadd vagy kivedd.', pickGo:'Kérem a képet', pickN:'{n} / 4 kiválasztva', pickNone:'Fotók nélkül, csak az este', igClicks:'kattintás az Instagramodra', messages:'üzenet', msgFor:'{n} üzenet neked',
       statsH:'A STREETDARE-ed eddig', statsP:'Az első szkenneléstől', peopleMet:'megismert ember', peopleMetP:'aki kihívást csinált veled és beírta a kódodat',
       daresShirt:'kihívás a pólóddal', scansAll:'szkennelés', msgsAll:'kapott üzenet', bestNight:'A legjobb estéd', bestP:'{d} · {n} kihívás, az eddigi csúcs',
       shirtless:'Shirtless kihívások, külön számolva',
       goingH:'Ma este mész valahova?', goingP:'Nézd meg, hogy kész-e a pólód, mielőtt elindulsz.', deck:'Aktív pakli', photo:'Profilkép', photoOk:'Megvan ✓', photoAdd:'Add hozzá →',
       skyH:'Az égboltod', skyP:'Minden este, amikor kimész, egy új csillag. Lapozz vissza az időben, és koppints egyre.', skyList:'Az összes este listában', skyNext:'a következő estéd', skyOpen:'Megnyitom ezt az estét', skyFeed:'A Group Feed megnyitása', skyBack:'Vissza az égboltra', skyShirt:'Pólós este', skyPass:'Shirtless Pass', skyLegend:'Nagyobb = több ember', skyLast:'Tegnap este',
       nightsH:'Az estéid', nightsEmpty:'Még nincs egy este sem. Vedd fel a pólódat, és itt jelenik meg az első.', passTag:'Shirtless este', openFeed:'A Group Feed megnyitása →',
       pm:'{p} új ember · {d} kihívás', launch:'Az indulási időszakban Áron és a STREETDARE csapata is láthatja az idővonaladat.',
       back:'← Kezdőlap', rename:'Átnevezés', renameQ:'Adj nevet ennek az estének', done:'Együtt megcsináltátok ✓', ownDare:'A saját kihívásod', partyTag:'Party Deck', streetTag:'Street Deck', devilTag:'Vad mód',
       photoDare:'fotós kihívás', private:'Ami itt történt, az kettőtök között marad.', someone:'Valaki', youWon:'Te nyertél', theyWon:'{n} nyert', bothWon:'Mindketten nyertetek', noneWon:'Most senki sem nyert',
       msgTomorrow:'Üzenet holnapra', sealedOne:'Egy üzenet vár rád. Holnap reggel nyílik meg.', noMsg:'{n} üzenet nélkül köszönt el.',
       addNote:'Jegyzet hozzáadása', addPhoto:'Fotó hozzáadása', notePh:'Mire akarsz emlékezni?', save:'Mentés', noteSaved:'Elmentve', photoUp:'Feltöltés…',
       hide:'Pillanat eltávolítása', hideQ:'Eltávolítod ezt a találkozást az idővonaladról? Nem vonható vissza.',
       plainDare:'Egy közös kihívás', earlier:'Még az emlékek előttről, ezért csak a kihívás maradt meg.',
       tooGood:'Túl jó ahhoz, hogy megtartsd magadnak', tooGoodP:'Ebből az estéből Instagram-sztori képet készítünk.',
       tagTip:'Jelöld meg a @street.dare-t, hogy megoszthassunk.', shTitle:'Kész a képed', shS1:'Nyomd hosszan a képet, aztán koppints a „Kép mentése” gombra.', shS2:'Nyisd meg az Instagramot (vagy bármelyik appot), és töltsd fel a fotóid közül.', shS3:'Jelöld meg a @street.dare-t, hogy megoszthassunk.', shShow:'Mutasd a képem', shClose:'Bezárás', shHint:'Nyomd hosszan a képet, aztán koppints a „Kép mentése” gombra.', shareFail:'Elmentettük a képet. Tedd ki sztoriba a fotóid közül.',
       welcome:'Szia, {n}', firstMem:'Az első STREETDARE emléked', youAnd:'Te és {n}', youTold:'Ezt írtad neki ({n}): „{m}”', seeNights:'Nézd meg az estéid között ↓',
       theDare:'A közös kihívásotok', follow:'Kövesd: @{ig}',
       passK:'Shirtless Pass 🎟️', passH:'Játszanál tovább ma este a barátaiddal?', passP:'Egy Shirtless Passszal a csapatod 24 órára saját kihívásokat kap: odamentek idegenekhez, pontokat gyűjtötök, és kiderül, ki nyeri az estét. Minden az estéid közé kerül, mint ez is. Írj Áronnak WhatsAppon, és elküldi a csapatodnak a kódot.', passBtn:'Írj Áronnak! 💬',
       shirtH:'Kéne saját póló?', shirtP:'Akkor hozzád jönnek oda az emberek, és minden este ilyen emlékeket hagy.', shirtBtn:'Mesélj többet', backFriends:'Vissza a barátaimhoz',
       memH:'Az emlékeid', memEmpty:'Itt még nincs semmi. Szkennelj be egy STREETDARE pólót, csináljatok meg egy kihívást, és mentsd el a találkozást.', peopleThrough:'ember, akit a STREETDARE-rel ismertél meg',
       nightOut:'{w} esti buli', afternoon:'{w} délután', day:'{w}', err:'Valami hiba történt. Próbáld újra.', adminH:'Idővonalak (admin)', adminP:'Minden találkozás minden pólón, a legújabb elöl. Csak adminok látják.' }
};
/* singular after "1" ("1 dare done", "1 reto hecho"); Hungarian always uses the singular after a number */
const ONE = { en:{ people:'new person met', dares:'dare done', scans:'scan tonight', igClicks:'click on your Instagram', messages:'message', peopleMet:'person met', daresShirt:'dare done with your shirt', scansAll:'scan', msgsAll:'message received' },
              es:{ people:'persona nueva', dares:'reto hecho', scans:'escaneo esta noche', igClicks:'clic en tu Instagram', messages:'mensaje', peopleMet:'persona conocida', daresShirt:'reto hecho con tu camiseta', scansAll:'escaneo', msgsAll:'mensaje recibido' } };
const tn = (k, n) => (Number(n) === 1 && ONE[L] && ONE[L][k]) || t(k);
const t = (k, v) => { let s = (T[L] || T.en)[k]; if (s == null) s = T.en[k] || ''; if (v) Object.keys(v).forEach(x => { s = s.split('{' + x + '}').join(v[x]); }); return s; };
/* the fat, round-cornered star from the A in the logo */
const STAR_D = 'M96.3 34.8 L94.9 33.4 L92.6 32.0 L83.2 28.4 L76.6 26.7 L69.9 25.4 L66.9 19.8 L64.2 15.2 L61.8 11.9 L59.9 9.6 L57.6 7.4 L55.3 5.7 L53.3 4.7 L50.8 4.2 L48.4 4.4 L45.8 5.4 L44.0 6.5 L41.2 9.2 L37.4 14.1 L33.1 20.8 L31.7 23.5 L31.2 24.0 L23.6 24.8 L17.3 26.0 L12.3 27.8 L9.1 29.3 L6.4 30.9 L3.8 33.4 L3.0 34.6 L2.4 36.0 L2.0 37.4 L2.0 40.2 L2.9 43.5 L4.8 47.3 L8.1 51.8 L16.4 60.3 L16.4 60.9 L14.6 66.5 L13.1 72.4 L10.9 83.2 L10.5 86.6 L10.5 88.7 L10.9 90.9 L11.8 92.9 L12.5 93.7 L14.0 94.7 L17.2 95.6 L21.8 95.6 L26.0 94.9 L30.9 93.6 L36.1 91.8 L45.6 87.7 L51.8 84.6 L52.3 84.6 L63.0 90.0 L68.6 92.5 L72.4 93.8 L76.7 94.8 L79.4 94.9 L81.1 94.6 L82.8 93.7 L84.2 92.0 L85.0 89.9 L85.4 87.9 L85.6 83.4 L85.4 80.2 L84.6 74.2 L82.3 63.2 L87.1 57.9 L91.3 52.9 L94.9 47.8 L96.7 44.6 L97.6 41.9 L97.9 38.9 L97.3 36.5Z';
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M96.3 34.8 L94.9 33.4 L92.6 32.0 L83.2 28.4 L76.6 26.7 L69.9 25.4 L66.9 19.8 L64.2 15.2 L61.8 11.9 L59.9 9.6 L57.6 7.4 L55.3 5.7 L53.3 4.7 L50.8 4.2 L48.4 4.4 L45.8 5.4 L44.0 6.5 L41.2 9.2 L37.4 14.1 L33.1 20.8 L31.7 23.5 L31.2 24.0 L23.6 24.8 L17.3 26.0 L12.3 27.8 L9.1 29.3 L6.4 30.9 L3.8 33.4 L3.0 34.6 L2.4 36.0 L2.0 37.4 L2.0 40.2 L2.9 43.5 L4.8 47.3 L8.1 51.8 L16.4 60.3 L16.4 60.9 L14.6 66.5 L13.1 72.4 L10.9 83.2 L10.5 86.6 L10.5 88.7 L10.9 90.9 L11.8 92.9 L12.5 93.7 L14.0 94.7 L17.2 95.6 L21.8 95.6 L26.0 94.9 L30.9 93.6 L36.1 91.8 L45.6 87.7 L51.8 84.6 L52.3 84.6 L63.0 90.0 L68.6 92.5 L72.4 93.8 L76.7 94.8 L79.4 94.9 L81.1 94.6 L82.8 93.7 L84.2 92.0 L85.0 89.9 L85.4 87.9 L85.6 83.4 L85.4 80.2 L84.6 74.2 L82.3 63.2 L87.1 57.9 L91.3 52.9 L94.9 47.8 L96.7 44.6 L97.6 41.9 L97.9 38.9 L97.3 36.5Z"/></svg>';
const LOC = () => L === 'hu' ? 'hu-HU' : L === 'es' ? 'es-ES' : 'en-GB';
const TZ = (() => { try{ return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid'; }catch(e){ return 'Europe/Madrid'; } })();
const hm = d => new Date(d).toLocaleTimeString(LOC(), { hour:'2-digit', minute:'2-digit', timeZone: TZ });
const dayMon = d => new Date(d).toLocaleDateString(LOC(), { day:'numeric', month:'short', timeZone: TZ });
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const params = new URLSearchParams(location.search);

let S = null;        /* session */
let D = { home: null, mine: [], pass: [], prof: null };
let NIGHTS = [];     /* shirt nights, newest first */
let urls = {};       /* signed picture urls by path */
let codeShown = false;
let NAMES = {};      /* the owner's own names for their nights, by night key */
let ACTIVE = 'classic'; /* the deck playing on the shirt */
const deckName = () => ACTIVE === 'street' ? t('streetTag') : t('party');

/* ---------- loading ---------- */
async function load(){
  S = await getSession();
  if (!S){ renderLogin(); return; }
  const dev = (() => { try{ return localStorage.getItem('sd_device'); }catch(e){ return null; } })();
  if (dev){ try{ await sb.rpc('claim_encounters', { p_device: dev }); }catch(e){} }
  const [h, m, p, pr] = await Promise.all([
    sb.rpc('owner_home'), sb.rpc('my_encounters'), sb.rpc('my_nights'),
    sb.from('profiles').select('name,avatar_url,role').eq('id', S.user.id).maybeSingle()
  ]);
  try{ const { data: nn } = await sb.from('night_names').select('night_key,name'); (nn || []).forEach(r => { NAMES[r.night_key] = r.name; }); }catch(e){}
  /* which deck is playing on the shirt (Street Deck early access, 17 Dec 2026) */
  try{ const { data: sh } = await sb.from('shirts').select('active_deck').eq('owner_id', S.user.id).order('created_at').limit(1); ACTIVE = (sh && sh[0] && sh[0].active_deck) || 'classic'; }catch(e){}
  D = { home: h.data || null, mine: m.data || [], pass: p.data || [], prof: pr.data || {} };
  if (params.get('admin') !== null && D.prof.role === 'admin'){
    const { data } = await sb.rpc('admin_encounters', { p_shirt: params.get('admin') || null });
    D.admin = data || [];
  }
  try{ localStorage.setItem('sd_owner', isOwner() ? '1' : '0'); }catch(e){}
  NIGHTS = buildNights();
  await signPhotos();
  route();
  /* the owner's live numbers come in as they happen */
  if (isOwner()) setInterval(refreshLive, 45000);
}
async function refreshLive(){
  if (!liveNight()) return;
  const { data } = await sb.rpc('owner_home'); if (!data) return;
  D.home = data; NIGHTS = buildNights(); await signPhotos(); route();
}
const isOwner = () => !!(D.home && D.home.shirts && D.home.shirts.length);

async function signPhotos(){
  const need = new Set();
  const add = p => { if (p && !urls[p]) need.add(p); };
  const encs = [].concat((D.home && D.home.encounters) || [], D.mine || [], D.admin || []);
  encs.forEach(e => { add(e.photo); (e.photos || []).forEach(add); (e.dares || []).forEach(d => { add(d.photo); add(d.owner_photo); }); });
  if (!need.size) return;
  try{
    const { data } = await sb.storage.from('moments').createSignedUrls([...need], 6 * 3600);
    (data || []).forEach(x => { if (x.signedUrl) urls[x.path] = x.signedUrl; });
  }catch(e){}
}

/* ---------- nights from the events: a new night starts after 6 quiet hours ---------- */
function buildNights(){
  if (!isOwner()) return [];
  const h = D.home, items = [];
  (h.events || []).forEach(e => items.push({ at: +new Date(e.at), k: 'ev', e }));
  (h.encounters || []).forEach(en => (en.dares || []).forEach(d => items.push({ at: +new Date(d.at), k: 'mo', en, d })));
  (h.plain || []).forEach(p => items.push({ at: +new Date(p.at), k: 'plain', p }));
  items.sort((a, b) => a.at - b.at);
  const out = []; let cur = null;
  items.forEach(it => {
    if (!cur || it.at - cur.end > 6 * 3600e3){ cur = { start: it.at, end: it.at, items: [] }; out.push(cur); }
    cur.items.push(it); cur.end = Math.max(cur.end, it.at);
  });
  out.forEach(n => {
    const ev = n.items.filter(i => i.k === 'ev').map(i => i.e);
    n.scans = ev.filter(e => e.e === 'scan').length;
    n.dares = ev.filter(e => e.e === 'done').length;
    n.people = new Set(ev.filter(e => e.e === 'done').map(e => e.d)).size;
    n.ig = ev.filter(e => e.e === 'ig_click').length;
    n.moments = n.items.filter(i => i.k === 'mo' || i.k === 'plain');
    const encs = [...new Set(n.items.filter(i => i.k === 'mo').map(i => i.en))];
    n.encs = encs;
    n.msgs = encs.filter(e => e.message || e.sealed).length;
    n.sealed = encs.filter(e => e.sealed).length;
    n.photos = []; encs.forEach(e => { if (e.photo) n.photos.push(e.photo); (e.photos || []).forEach(p => n.photos.push(p)); (e.dares || []).forEach(d => { if (d.photo) n.photos.push(d.photo); if (d.owner_photo) n.photos.push(d.owner_photo); }); });
    n.best = encs.map(e => e.message).filter(Boolean)[0] || '';
    n.key = new Date(n.start).toISOString().slice(0, 13);
  });
  return out.filter(n => n.scans || n.dares || n.moments.length).reverse();
}
/* "Friday night out · 28 Nov": the evening a night belongs to, even when it ends at 4 in the morning */
function nightName(n){
  if (NAMES[n.key]) return NAMES[n.key];
  const d = new Date(n.start), shifted = new Date(n.start - 6 * 3600e3);
  const hr = +d.toLocaleString('en-GB', { hour:'2-digit', hour12:false, timeZone: TZ });
  const w = cap(shifted.toLocaleDateString(LOC(), { weekday:'long', timeZone: TZ }));
  return hr >= 17 || hr < 6 ? t('nightOut', { w }) : hr >= 12 ? t('afternoon', { w }) : t('day', { w });
}
const nightDate = n => dayMon(n.start - 6 * 3600e3);
const liveNight = () => { const n = NIGHTS[0]; return n && Date.now() - n.end < 3 * 3600e3 ? n : null; };

/* ---------- small pieces ---------- */
const img = (path, cls) => urls[path] ? '<img class="' + (cls || '') + '" src="' + esc(urls[path]) + '" alt="" loading="lazy">' : '';
const dareText = d => (L === 'es' && d.text_es) ? d.text_es : (L === 'hu' && d.text_hu) ? d.text_hu : (d.text || '');
const tag = d => d.own ? t('ownDare') : d.deck === 'spicy' ? t('devilTag') : d.deck === 'street' ? t('streetTag') : t('partyTag');
function answerHtml(d, who, perspective){
  let h = '';
  if (d.winner){ const youWin = (perspective === 'owner') === (d.winner === 'owner'); const wt = d.winner === 'both' ? t('bothWon') : d.winner === 'none' ? t('noneWon') : youWin ? t('youWon') : t('theyWon', { n: who }); h += '<div class="ans"><small>🏆</small><b>' + esc(wt) + '</b></div>'; }
  if (d.a1 || d.a2){
    const lab = d['label_' + L] || d.label_en || '';
    let v;
    if (d.a2){ /* two fields: the scanner typed theirs first, then the owner's */
      const you = L === 'es' ? 'Tú' : L === 'hu' ? 'Te' : 'You';
      const sc = perspective === 'owner' ? who : you, ow = perspective === 'owner' ? you : who;
      v = '<b>' + esc(sc) + ':</b> ' + esc(d.a1 || '–') + '<br><b>' + esc(ow) + ':</b> ' + esc(d.a2);
    } else v = '<b>' + esc(d.a1) + '</b>';
    h += '<div class="ans">' + (lab ? '<small>' + esc(lab) + '</small>' : '') + '<span>' + v + '</span></div>';
  }
  return h;
}
function upsells(){
  return '<div class="upsell yellow"><small>' + esc(t('passK')) + '</small><h2 class="display">' + esc(t('passH')) + '</h2><p>' + esc(t('passP')) + '</p><a class="btn red wa" href="https://wa.me/36308904103" target="_blank" rel="noopener">' + esc(t('passBtn')) + '</a></div>' +
         '<div class="upsell blue"><h2 class="display">' + esc(t('shirtH')) + '</h2><p>' + esc(t('shirtP')) + '</p><a class="btn" href="/?home=1#join">' + esc(t('shirtBtn')) + '</a></div>';
}
/* night thumbnails without a photo: a shirt for shirt nights, a ticket for Shirtless Pass nights */
const ICO_SHIRT = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 9l-9 5 3 9 4-2v18h18V21l4 2 3-9-9-5c-1.5 3-4 4.5-7 4.5S18.5 12 17 9z"/></svg>';
const ICO_PASS = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 15a3 3 0 0 1 3-3h26a3 3 0 0 1 3 3v5a4 4 0 0 0 0 8v5a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3v-5a4 4 0 0 0 0-8z"/><path class="cut" d="M29 13v4m0 5v4m0 5v4"/></svg>';
const stars = () => '<i class="bgstar s1">' + STAR + '</i><i class="bgstar s2">' + STAR + '</i><i class="bgstar s3">' + STAR + '</i>';
function passList(){
  return (D.pass || []).map(p => ({ at: +new Date(p.begun_at || p.created_at || p.started_at || Date.now()), p }));
}

/* ---------- views ---------- */
function route(){
  $('loading').hidden = true; const app = $('app'); app.hidden = false;
  const h = location.hash.match(/^#n=(.+)$/);
  if (D.admin) return renderAdmin(app);
  if (h && isOwner()){ const n = NIGHTS.find(x => x.key === decodeURIComponent(h[1])); if (n) return renderNight(app, n); }
  if (isOwner()) return renderOwner(app);
  renderScanner(app);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });

function renderLogin(){
  $('loading').hidden = true; const app = $('app'); app.hidden = false;
  app.innerHTML = '<h1 class="display">' + esc(t('loginH')) + '</h1><p class="sub">' + esc(t('loginP')) + '</p>' +
    '<a class="btn red" href="/login/?next=' + encodeURIComponent(location.pathname + location.search) + '">' + esc(t('loginBtn')) + '</a>';
}

/* ===== owner home ===== */
function renderOwner(app){
  const h = D.home, st = h.stats || {}, live = liveNight(), name = (D.prof && D.prof.name) || '';
  let html = '';
  /* tonight first (if a night is running), then always the summary of the last finished night, then the totals */
  if (live) html += liveCard(live, h);
  /* the last-night block only if that night was last night (or earlier tonight); nothing for older nights (Aron, 28 Nov) */
  const nday = ms => new Date(ms - 6 * 3600e3).toLocaleDateString('en-CA', { timeZone: TZ });
  const cand = live ? NIGHTS[1] : NIGHTS[0];
  /* ...and only if something happened: a night with 0 people met and 0 dares isn't shown (Aron, 30 Nov) */
  const last = cand && (cand.people || cand.dares) && [nday(Date.now()), nday(Date.now() - 24 * 3600e3)].includes(nday(cand.start)) ? cand : null;
  if (last) html += lastNightCard(last);
  else if (!live) html += '<div class="kicker">' + esc(t('hey', { n: name })) + '</div>';
  /* stats */
  const best = NIGHTS.slice().sort((a, b) => b.dares - a.dares)[0];
  html += '<section class="sect"><h2 class="display">' + esc(t('statsH')) + '</h2><p class="sub">' + esc(t('statsP')) + '</p><div class="statgrid">' +
    '<div class="st big red"><b class="display">' + (st.people || 0) + '</b><span>' + esc(tn('peopleMet', (st.people || 0))) + '</span><small>' + esc(t('peopleMetP')) + '</small></div>' +
    '<div class="st"><b class="display">' + (st.dares || 0) + '</b><span>' + esc(tn('daresShirt', (st.dares || 0))) + '</span></div>' +
    '<div class="st"><b class="display">' + (st.scans || 0) + '</b><span>' + esc(tn('scansAll', (st.scans || 0))) + '</span></div>' +
    '<div class="st"><b class="display">' + (st.ig || 0) + '</b><span>' + esc(tn('igClicks', (st.ig || 0))) + '</span></div>' +
    '<div class="st"><b class="display">' + (st.messages || 0) + '</b><span>' + esc(tn('msgsAll', (st.messages || 0))) + '</span></div>' +
    (best && best.dares ? '<a class="st wide blue" href="#n=' + encodeURIComponent(best.key) + '"><span class="k">' + esc(t('bestNight')) + '</span><b class="display sm">' + esc(nightName(best)) + '</b><span>' + esc(t('bestP', { d: nightDate(best), n: best.dares })) + '</span><i class="starico">' + STAR + '</i></a>' : '') +
    '<div class="st wide dashed"><span>' + esc(t('shirtless')) + '</span><b class="display sm">' + (st.shirtless || 0) + '</b></div>' +
    '</div></section>';
  /* going out tonight? (evenings, when not already live) */
  const hr = +new Date().toLocaleString('en-GB', { hour:'2-digit', hour12:false, timeZone: TZ });
  if (!live && (hr >= 17 || hr < 3)){
    const ph = !!(D.prof && D.prof.avatar_url);
    html += '<section class="going"><h2 class="display">' + esc(t('goingH')) + '</h2><p>' + esc(t('goingP')) + '</p>' +
      '<a class="gorow dark" href="/me/#s-decks"><span>' + esc(t('deck')) + '</span><b>' + esc(deckName()) + ' →</b></a>' +
      '<a class="gorow" href="/me/"><span>' + esc(t('photo')) + '</span><b>' + esc(ph ? t('photoOk') : t('photoAdd')) + '</b></a></section>';
  }
  html += skyHtml();
  html += '<p class="launchnote">' + esc(t('launch')) + '</p>';
  app.innerHTML = html;
  wireShare(app);
  wireSky(app);
  /* "someone scanned your shirt" notifications: offered right under the first block (Aron, 8 Dec) */
  if (window.sdPushOffer && S && app.firstElementChild) sdPushOffer({ after: app.firstElementChild, token: S.access_token, uid: S.user.id, lang: L });
  const eye = $('eyeBtn'); if (eye) eye.onclick = () => { codeShown = !codeShown; renderOwner(app); };
}
function liveCard(n, h){
  const firstScan = n.items.find(i => i.k === 'ev'), mo = n.moments.slice().reverse(), last = mo[0];
  /* the code is hidden until the eye is tapped, so nobody reads it over your shoulder */
  const EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' + (codeShown ? '<path d="M3 3l18 18"/>' : '') + '</svg>';
  let s = h.code ? '<div class="codecard"><small>' + esc(t('yourCode')) + '</small><div class="coderow"><b class="display' + (codeShown ? '' : ' masked') + '">' + esc(codeShown ? h.code : '••••') + '</b>' +
    '<button type="button" class="eyebtn" id="eyeBtn" aria-pressed="' + codeShown + '" aria-label="' + esc(codeShown ? t('hideCode') : t('showCode')) + '">' + EYE + '</button></div><span>' + esc(codeShown ? t('codeP') : t('codeTap')) + '</span></div>' : '';
  s += '<section class="livecard">' + stars() + '<div class="livek"><i class="dot"></i>' + esc(t('live')) + '</div><h1 class="display">' + esc(nightName(n)) + '</h1>' +
    '<p>' + esc(t('since', { t: hm(n.start), deck: deckName() })) + '</p><div class="tiles3">' +
    '<div><b class="display y">' + n.people + '</b><span>' + esc(tn('people', n.people)) + '</span></div>' +
    '<div><b class="display">' + n.dares + '</b><span>' + esc(tn('dares', n.dares)) + '</span></div>' +
    '<div><b class="display">' + n.scans + '</b><span>' + esc(tn('scans', n.scans)) + '</span></div></div>' +
    (n.ig ? '<p class="small">' + esc(n.ig === 1 && L === 'en' ? t('igSoFar1') : t('igSoFar', { n: n.ig })) + '</p>' : '') + '</section>';
  if (last) s += '<div class="kicker">' + esc(t('justNow', { t: hm(last.at) })) + '</div>' + momentCard(last, true);
  if (n.sealed) s += '<div class="sealcard"><b class="display">' + esc(n.sealed === 1 ? t('sealed1') : t('sealed', { n: n.sealed })) + '</b><span>' + esc(t('sealedP')) + '</span></div>';
  s += '<section class="sect"><h2 class="display">' + esc(t('soFar')) + '</h2><ol class="mini-tl">' +
    mo.map(i => '<li><i class="d"></i><div>' + (i.k === 'mo' && (i.d.photo || i.en.photo) ? img(i.d.photo || i.en.photo, 'th') : '') +
      '<span><small>' + esc(hm(i.at)) + (i.k === 'mo' && i.en.name ? ' · ' + esc(i.en.name) : '') + '</small><b>' + esc(i.k === 'mo' ? dareText(i.d) : (i.p.text || t('plainDare'))) + '</b></span></div></li>').join('') +
    (firstScan ? '<li class="start"><i class="d"></i><div><span><small>' + esc(t('started', { t: hm(firstScan.at) })) + '</small></span></div></li>' : '') +
    '</ol><a class="btn" href="#n=' + encodeURIComponent(n.key) + '">' + esc(t('openTonight')) + '</a></section>' +
    '<div class="dashedbox"><b>' + esc(t('fullTomorrow')) + '</b><span>' + esc(t('fullTomorrowP')) + '</span></div>';
  return s;
}
function lastNightCard(n){
  const ph = n.photos.slice(0, 3);
  return '<section class="lastnight sect"><div class="kicker">' + esc(t('lastNight')) + '</div><h1 class="display">' + esc(nightName(n)) + '</h1>' +
    '<p class="sub">' + esc(nightDate(n) + ' · ' + hm(n.start) + ' – ' + hm(n.end)) + '</p>' +
    (ph.length ? '<div class="collage c' + ph.length + '">' + ph.map(p => img(p)).join('') + '</div>' : '<div class="collage none">' + stars() + '</div>') +
    '<div class="tiles3 light"><div><b class="display y">' + n.people + '</b><span>' + esc(tn('people', n.people)) + '</span></div><div><b class="display r">' + n.dares + '</b><span>' + esc(tn('dares', n.dares)) + '</span></div><div><b class="display">' + n.ig + '</b><span>' + esc(tn('igClicks', n.ig)) + '</span></div></div>' +
    (n.best ? '<div class="msgcard"><small>' + esc(t('msgFor', { n: n.msgs })) + '</small><p class="display">“' + esc(n.best) + '”</p></div>' : '') +
    '<div class="row2"><a class="btn red" href="#n=' + encodeURIComponent(n.key) + '">' + esc(t('openNight')) + '</a><button class="btn yel" type="button" data-share="' + esc(n.key) + '">' + esc(t('share')) + '</button></div></section>';
}
function nightsList(){
  const rows = NIGHTS.map(n => ({ at: n.start, html: '<a class="nrow" href="#n=' + encodeURIComponent(n.key) + '">' + (n.photos[0] ? img(n.photos[0], 'nth') : '<i class="nth ph">' + ICO_SHIRT + '</i>') +
    '<span><b class="display">' + esc(nightName(n)) + '</b><small>' + esc(nightDate(n) + ' · ' + t('pm', { p: n.people, d: n.dares })) + '</small></span><em>→</em></a>' }))
    .concat(passList().map(x => ({ at: x.at, html: '<a class="nrow pass" href="/pass/?n=' + esc(x.p.id) + '"><i class="nth pass">' + ICO_PASS + '</i><span><small class="y">' + esc(t('passTag')) + '</small><b class="display">' + esc(x.p.name || '') + '</b><small>' + esc(dayMon(x.at) + ' · ' + t('openFeed')) + '</small></span></a>' })))
    .sort((a, b) => b.at - a.at);
  return '<section class="sect"><h2 class="display">' + esc(t('nightsH')) + '</h2>' + (rows.length ? '<div class="nlist">' + rows.map(r => r.html).join('') + '</div>' : '<p class="sub">' + esc(t('nightsEmpty')) + '</p>') + '</section>';
}

/* ===== your sky: every night a star (8 Dec 2026) =====
   Oldest night on the left, newest on the right, then an outline star for the next one. Yellow =
   shirt night, red = Shirtless Pass night, bigger = more people met. Each star carries up to two
   of that night's pictures. It opens scrolled to the newest night; tap a star and the sky zooms in. */
let SKY = [];
function skyItems(){
  const a = NIGHTS.map(n => ({ at: n.start, kind: 'shirt', n }))
    .concat(passList().map(x => ({ at: x.at, kind: 'pass', p: x.p })));
  return a.sort((x, y) => x.at - y.at);
}
function skyHtml(){
  SKY = skyItems();
  const rows = NIGHTS.map(n => ({ at: n.start, html: '<a class="nrow" href="#n=' + encodeURIComponent(n.key) + '">' + (n.photos[0] ? img(n.photos[0], 'nth') : '<i class="nth ph">' + ICO_SHIRT + '</i>') +
    '<span><b class="display">' + esc(nightName(n)) + '</b><small>' + esc(nightDate(n) + ' · ' + t('pm', { p: n.people, d: n.dares })) + '</small></span><em>→</em></a>' }))
    .concat(passList().map(x => ({ at: x.at, html: '<a class="nrow pass" href="/pass/?n=' + esc(x.p.id) + '"><i class="nth pass">' + ICO_PASS + '</i><span><small class="y">' + esc(t('passTag')) + '</small><b class="display">' + esc(x.p.name || '') + '</b><small>' + esc(dayMon(x.at) + ' · ' + t('openFeed')) + '</small></span></a>' })))
    .sort((a, b) => b.at - a.at);
  if (!SKY.length) return '<section class="sect"><h2 class="display">' + esc(t('skyH')) + '</h2><p class="sub">' + esc(t('nightsEmpty')) + '</p></section>';
  const H = 440, GAP = 150, W = Math.max(360, 100 + SKY.length * GAP + 90);
  const YS = [300, 170, 320, 140, 280, 190, 330, 150];
  let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  let dots = '';
  for (let k = 0; k < Math.round(W / 9); k++) dots += '<i class="skd" style="left:' + Math.round(rnd() * W) + 'px;top:' + Math.round(rnd() * H) + 'px;animation-delay:' + (Math.round(rnd() * 30) / 10) + 's' + (rnd() > .8 ? ';width:3px;height:3px' : '') + '"></i>';
  const pts = [];
  let stars = '';
  SKY.forEach((it, i) => {
    const x = 90 + i * GAP, y = YS[i % YS.length];
    const people = it.kind === 'shirt' ? it.n.people : 4;
    const size = Math.round(28 + Math.min(people, 8) * 5);
    pts.push([x, y]); it.x = x; it.y = y;
    const hi = y < 230, ty = hi ? y + size / 2 + 26 : y - size / 2 - 104;
    const ph = it.kind === 'shirt' ? it.n.photos.slice(0, 2) : [];
    const thumb = (src, k) => '<span class="skth t' + k + '" style="left:' + (x + (k ? 14 : -46)) + 'px;top:' + (ty + (k ? 6 : 0)) + 'px">' + (src ? img(src) : '<i class="ph">' + (it.kind === 'pass' ? ICO_PASS : ICO_SHIRT) + '</i>') + '</span>';
    stars += (ph.length ? ph.map((p, k) => thumb(p, k)).join('') : thumb(null, 0));
    const label = it.kind === 'shirt' ? nightName(it.n) : (it.p.name || t('passTag'));
    const date = it.kind === 'shirt' ? nightDate(it.n) : dayMon(it.at);
    stars += '<span class="skcap" style="left:' + (x - 60) + 'px;top:' + (hi ? ty + 84 : ty - 20) + 'px">' + esc(label) + '</span>';
    stars += '<button type="button" class="skst ' + it.kind + '" data-sky="' + i + '" style="left:' + (x - 40) + 'px;top:' + (y - size / 2) + 'px;--s:' + size + 'px;--d:' + ((i * .37) % 2.6).toFixed(2) + 's" aria-label="' + esc(label + ', ' + date) + '">' + STAR + '<small>' + esc(date) + '</small></button>';
  });
  const nx = 90 + SKY.length * GAP - 20, ny = 120;
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + ' L' + nx + ' ' + ny;
  stars += '<span class="sknext" style="left:' + (nx - 22) + 'px;top:' + (ny - 22) + 'px"><i class="sdstar"></i><small>' + esc(t('skyNext')) + '</small></span>';
  return '<section class="sect skysec"><h2 class="display">' + esc(t('skyH')) + '</h2><p class="sub">' + esc(t('skyP')) + '</p>' +
    '<div class="sky" id="sky"><div class="skyin" id="skyIn" style="width:' + W + 'px;height:' + H + 'px">' + dots +
    '<svg class="skpath" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true"><path d="' + path + '"/></svg>' + stars + '</div>' +
    '<div class="sklegend"><span><i class="y"></i>' + esc(t('skyShirt')) + '</span><span><i class="r"></i>' + esc(t('skyPass')) + '</span><span>' + esc(t('skyLegend')) + '</span></div></div>' +
    '<div class="skysheet" id="skySheet" hidden></div>' +
    '<details class="sklist"><summary>' + esc(t('skyList')) + '</summary><div class="nlist">' + rows.map(r => r.html).join('') + '</div></details></section>';
}
function wireSky(app){
  const sky = app.querySelector('#sky'); if (!sky) return;
  const inner = sky.querySelector('#skyIn'), sheet = app.querySelector('#skySheet');
  requestAnimationFrame(() => { sky.scrollLeft = sky.scrollWidth; });
  const reset = () => { inner.style.transform = ''; sky.classList.remove('zoomed'); sheet.hidden = true; inner.querySelectorAll('.skst.sel').forEach(b => b.classList.remove('sel')); };
  inner.querySelectorAll('[data-sky]').forEach(b => b.onclick = () => {
    const it = SKY[+b.dataset.sky]; if (!it) return;
    if (b.classList.contains('sel')){ reset(); return; }
    reset(); b.classList.add('sel');
    const k = 1.8, vw = sky.clientWidth, sl = sky.scrollLeft;
    inner.style.transform = 'translate(' + Math.round(vw / 2 + sl - it.x * k) + 'px,' + Math.round(200 - it.y * k) + 'px) scale(' + k + ')';
    sky.classList.add('zoomed');
    let h = '';
    if (it.kind === 'shirt'){
      const n = it.n, ph = n.photos.slice(0, 3);
      h = (ph.length ? '<div class="skpics">' + ph.map(p => img(p)).join('') + '</div>' : '') +
        '<small class="k">' + esc(nightDate(n)) + '</small><h3 class="display">' + esc(nightName(n)) + '</h3><p>' + esc(t('pm', { p: n.people, d: n.dares })) + '</p>' +
        (n.best ? '<p class="skmsg display">“' + esc(n.best) + '”</p>' : '') +
        '<a class="btn red" href="#n=' + encodeURIComponent(n.key) + '">' + esc(t('skyOpen')) + '</a>';
    } else {
      h = '<small class="k">' + esc(dayMon(it.at)) + '</small><h3 class="display">' + esc(it.p.name || t('passTag')) + '</h3><p>' + esc(t('passTag')) + '</p>' +
        '<a class="btn red" href="/pass/?n=' + esc(it.p.id) + '">' + esc(t('skyFeed')) + '</a>';
    }
    sheet.innerHTML = h + '<button class="btn plain" type="button" data-skyback>' + esc(t('skyBack')) + '</button>';
    sheet.hidden = false;
    sheet.querySelector('[data-skyback]').onclick = reset;
    sheet.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/* ===== one moment on a timeline ===== */
function momentCard(i, compact){
  if (i.k === 'plain'){
    return '<article class="moment"><div class="mcard"><div class="mtop"><span>' + esc(i.p.own ? t('ownDare') : t('partyTag')) + '</span><em>' + esc(t('done')) + '</em></div>' +
      '<p class="dtext">' + esc(dareText(i.p) || t('plainDare')) + '</p>' + (compact ? '' : '<small class="muted">' + esc(t('earlier')) + '</small>') + '</div></article>';
  }
  const d = i.d, en = i.en, who = en.name || t('someone');
  const pics = [d.photo, d.owner_photo].filter(Boolean);
  let s = '<article class="moment">' + (compact ? '' : '<div class="mwho">' + esc(hm(i.at) + ' · ' + who) + '</div>') +
    '<div class="mcard">' + (pics.length ? '<div class="mpics p' + pics.length + '">' + pics.map(p => img(p)).join('') + '</div>' : '') +
    '<div class="mbody"><div class="mtop"><span>' + esc(tag(d)) + (d.photo ? ' · ' + esc(t('photoDare')) : '') + '</span><em>' + esc(t('done')) + '</em></div>' +
    '<p class="dtext">' + esc(dareText(d)) + '</p>' + (d.extra === 'private' ? '<small class="muted">' + esc(t('private')) + '</small>' : answerHtml(d, who, 'owner')) +
    (d.note ? '<p class="note">' + esc(d.note) + '</p>' : '') + '</div></div>';
  if (!compact){
    /* the encounter's goodbye goes under its last dare */
    const lastOf = (en.dares || [])[en.dares.length - 1];
    if (lastOf && lastOf.id === d.id){
      const byePics = [en.photo].concat(en.photos || []).filter(Boolean);
      if (byePics.length) s += '<div class="mpics p' + Math.min(byePics.length, 3) + ' bye">' + byePics.map(p => img(p)).join('') + '</div>';
      if (en.message) s += '<div class="msgbox"><small>' + esc(t('msgTomorrow')) + '</small><p class="display">“' + esc(en.message) + '”</p></div>';
      else if (en.sealed) s += '<div class="msgbox sealed"><small>' + esc(t('msgTomorrow')) + '</small><p>' + esc(t('sealedOne')) + '</p></div>';
      const c = [];
      if (en.instagram) c.push('<a class="cbtn ig" target="_blank" rel="noopener" href="https://instagram.com/' + encodeURIComponent(en.instagram) + '">Instagram @' + esc(en.instagram) + '</a>');
      if (en.whatsapp) c.push('<a class="cbtn wa" target="_blank" rel="noopener" href="https://wa.me/' + esc(en.whatsapp.replace(/\D/g, '')) + '">WhatsApp</a>');
      if (c.length) s += '<div class="crow">' + c.join('') + '</div>';
      if (!en.message && !en.sealed && !c.length && !en.photo && !(en.photos || []).length && en.name) s += '<small class="muted">' + esc(t('noMsg', { n: en.name })) + '</small>';
    }
    s += '<div class="macts"><button class="mini" type="button" data-note="' + d.id + '">' + esc(t('addNote')) + '</button><button class="mini" type="button" data-photo="' + d.id + '">' + esc(t('addPhoto')) + '</button></div>';
  }
  return s + '</article>';
}

/* ===== a night's timeline ===== */
function renderNight(app, n){
  let s = '<div class="nhead"><a class="mini plain" href="#">' + esc(t('back')) + '</a><button class="mini yel" type="button" data-share="' + esc(n.key) + '">' + esc(t('share')) + '</button></div>' +
    '<h1 class="display">' + esc(nightName(n)) + '</h1><p class="sub">' + esc(nightDate(n) + ' · ' + hm(n.start) + ' – ' + hm(n.end)) + ' <button class="mini" type="button" id="renameBtn">' + esc(t('rename')) + '</button></p>' +
    '<div class="chips"><span><b>' + n.people + '</b> ' + esc(tn('people', n.people)) + '</span><span><b>' + n.dares + '</b> ' + esc(tn('dares', n.dares)) + '</span><span><b>' + n.ig + '</b> ' + esc(tn('igClicks', n.ig)) + '</span><span><b>' + n.msgs + '</b> ' + esc(tn('messages', n.msgs)) + '</span></div>' +
    '<div class="tl">' + n.moments.map(i => momentCard(i, false)).join('') + '</div>' +
    '<section class="sharebox"><h2 class="display">' + esc(t('tooGood')) + '</h2><p>' + esc(t('tooGoodP')) + '</p><button class="btn yel" type="button" data-share="' + esc(n.key) + '">' + esc(t('share')) + '</button></section>' +
    '<p class="launchnote">' + esc(t('launch')) + '</p>';
  app.innerHTML = s;
  $('renameBtn').onclick = async () => {
    const v = prompt(t('renameQ'), nightName(n)); if (v == null) return;
    const name = v.trim().slice(0, 40);
    if (name && window.sdHurtful && sdHurtful(name)) return;
    const q = name ? sb.from('night_names').upsert({ owner_id: S.user.id, night_key: n.key, name, updated_at: new Date().toISOString() })
                   : sb.from('night_names').delete().eq('night_key', n.key);
    const { error } = await q;
    if (error) return toast(t('err'));
    if (name) NAMES[n.key] = name; else delete NAMES[n.key];
    toast(t('noteSaved')); route();
  };
  wireShare(app); wireMoments(app);
}
function wireMoments(app){
  app.querySelectorAll('[data-note]').forEach(b => b.onclick = async () => {
    const id = +b.dataset.note, d = findDare(id);
    const v = prompt(t('notePh'), (d && d.note) || ''); if (v == null) return;
    if (window.sdHurtful && sdHurtful(v)) return;
    const { data, error } = await sb.rpc('owner_moment_edit', { p_dare: id, p_note: v });
    if (error || data !== 'ok') return toast(t('err'));
    if (d) d.note = v.trim() || null; toast(t('noteSaved')); route();
  });
  app.querySelectorAll('[data-photo]').forEach(b => b.onclick = () => { photoFor = +b.dataset.photo; $('ownerPhotoIn').click(); });
}
let photoFor = null;
$('ownerPhotoIn').onchange = async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f || !photoFor) return;
  const d = findDare(photoFor), shirt = D.home.shirts[0];
  toast(t('photoUp'));
  try{
    const blob = await shrink(f, 1080, .8), path = shirt + '/owner/' + crypto.randomUUID() + '.jpg';
    const { error } = await sb.storage.from('moments').upload(path, blob, { contentType:'image/jpeg' });
    if (error) throw error;
    const { data } = await sb.rpc('owner_moment_edit', { p_dare: photoFor, p_photo: path });
    if (data !== 'ok') throw new Error('edit');
    if (d) d.owner_photo = path; await signPhotos(); toast(t('noteSaved')); route();
  }catch(x){ toast(t('err')); }
};
function findDare(id){ for (const en of (D.home.encounters || [])) for (const d of (en.dares || [])) if (d.id === id) return d; return null; }
/* upright whichever way the phone was held, then shrunk (js/photo.js) */
async function shrink(file, max, q){ return sdPhoto.blob(await sdPhoto.canvas(file, max), q); }

/* ===== the scanner's own memories ===== */
function renderScanner(app){
  const mine = D.mine || [], first = mine[0], name = (D.prof && D.prof.name) || '';
  let s = '';
  if (params.get('saved') && first){
    const d = (first.dares || [])[first.dares.length - 1] || {}, ph = first.photo || d.photo;
    s += '<div class="kicker">' + esc(t('welcome', { n: name })) + '</div><h1 class="display">' + esc(t('firstMem')) + '</h1>' +
      '<article class="memcard' + (ph ? '' : ' nophoto') + '">' + (ph ? img(ph, 'memph') : stars()) +
      '<div class="memb"><div class="who">' + (first.owner_photo ? '<img class="av" src="' + esc(first.owner_photo) + '" alt="">' : '') + '<span><b>' + esc(t('youAnd', { n: first.owner_name || '' })) + '</b><small>' + esc(dayMon(first.at) + ' · ' + hm(first.at)) + '</small></span></div>' +
      (ph ? '' : '<small class="k">' + esc(t('theDare')) + '</small>') + '<p class="' + (ph ? 'dtext' : 'display big') + '">' + esc(dareText(d)) + '</p>' + answerHtml(d, first.owner_name || '', 'scanner') +
      '<em class="donetag">' + esc(t('done')) + '</em>' + (first.message ? '<p class="told">' + esc(t('youTold', { n: first.owner_name || '', m: first.message })) + '</p>' : '') + '</div></article>' +
      (first.owner_ig ? '<a class="swapcard" target="_blank" rel="noopener" href="https://instagram.com/' + encodeURIComponent(first.owner_ig) + '"><b>' + esc(t('follow', { ig: first.owner_ig })) + '</b></a>' : '') +
      upsells() + '<a class="btn plain" href="/p/?s=' + encodeURIComponent(first.shirt) + '">' + esc(t('backFriends')) + '</a>';
  }
  const people = new Set(mine.map(e => e.shirt)).size;
  s += '<section class="sect"><h2 class="display">' + esc(t('memH')) + '</h2>' + (mine.length ? '<p class="sub"><b>' + people + '</b> ' + esc(t('peopleThrough')) + '</p>' : '');
  const rows = mine.map(e => ({ at: +new Date(e.at), html: scannerRow(e) })).concat(passList().map(x => ({ at: x.at,
    html: '<a class="nrow pass" href="/pass/?n=' + esc(x.p.id) + '"><i class="nth pass">' + ICO_PASS + '</i><span><small class="y">' + esc(t('passTag')) + '</small><b class="display">' + esc(x.p.name || '') + '</b><small>' + esc(dayMon(x.at) + ' · ' + t('openFeed')) + '</small></span></a>' }))).sort((a, b) => b.at - a.at);
  s += rows.length ? rows.map(r => r.html).join('') : '<p class="sub">' + esc(t('memEmpty')) + '</p>';
  s += '</section>';
  if (!params.get('saved')) s += '<div class="upsell blue"><h2 class="display">' + esc(t('shirtH')) + '</h2><p>' + esc(t('shirtP')) + '</p><a class="btn" href="/?home=1#join">' + esc(t('shirtBtn')) + '</a></div>';
  app.innerHTML = s;
}
function scannerRow(e){
  const ph = e.photo || ((e.dares || []).find(d => d.photo) || {}).photo;
  return '<article class="srow">' + (ph ? img(ph, 'sth') : '') + '<div><small class="k">' + esc(t('youAnd', { n: e.owner_name || '' })) + ' · ' + esc(dayMon(e.at) + ' · ' + hm(e.at)) + '</small>' +
    (e.dares || []).map(d => '<p class="dtext">' + esc(dareText(d)) + '</p>' + answerHtml(d, e.owner_name || '', 'scanner')).join('') +
    (e.message ? '<p class="told">' + esc(t('youTold', { n: e.owner_name || '', m: e.message })) + '</p>' : '') +
    (e.owner_ig ? '<a class="cbtn ig" target="_blank" rel="noopener" href="https://instagram.com/' + encodeURIComponent(e.owner_ig) + '">' + esc(t('follow', { ig: e.owner_ig })) + '</a>' : '') + '</div></article>';
}

/* ===== admin: every encounter ===== */
function renderAdmin(app){
  app.innerHTML = '<h1 class="display">' + esc(t('adminH')) + '</h1><p class="sub">' + esc(t('adminP')) + '</p>' +
    (D.admin || []).map(e => '<article class="srow admin">' + (e.photo ? img(e.photo, 'sth') : '') + '<div><small class="k">' + esc((e.owner_name || e.shirt) + ' · ' + (e.name || t('someone')) + ' · ' + dayMon(e.at) + ' ' + hm(e.at)) + '</small>' +
      (e.dares || []).map(d => '<p class="dtext">' + esc(dareText(d)) + '</p>' + (d.photo ? img(d.photo, 'sth') : '') + answerHtml(d, e.name || t('someone'), 'owner')).join('') +
      (e.message ? '<p class="told">“' + esc(e.message) + '”</p>' : '') +
      (e.instagram ? '<small>IG @' + esc(e.instagram) + '</small> ' : '') + (e.whatsapp ? '<small>WA ' + esc(e.whatsapp) + '</small>' : '') + '</div></article>').join('');
}

/* ===== Share this night: a 1080×1920 Story image drawn on the phone ===== */
function wireShare(app){ app.querySelectorAll('[data-share]').forEach(b => b.onclick = () => shareNight(NIGHTS.find(n => n.key === b.dataset.share), b)); }
function loadImg(src){ return new Promise(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
function starPath(ctx, cx, cy, r){
  /* the logo star, traced from the shirt back, filled */
  const p = new Path2D(STAR_D);
  ctx.save(); ctx.translate(cx - r, cy - r); ctx.scale(r / 50, r / 50);
  ctx.fill(p); ctx.restore();
}
function cover(ctx, im, x, y, w, h, r){
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
  const k = Math.max(w / im.width, h / im.height), iw = im.width * k, ih = im.height * k;
  ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); ctx.restore();
}
/* Before the picture is drawn, the player picks which pictures go on it (Aron, 30 Nov). */
function pickPhotos(n){
  const all = (n.photos || []).filter(p => urls[p]);
  if (all.length <= 1) return Promise.resolve(all);
  shareCss();
  return new Promise(resolve => {
    const chosen = all.slice(0, 4);
    const ov = document.createElement('div'); ov.className = 'snm'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="box pick"><h2></h2><p class="pp"></p><div class="pgrid"></div><p class="pn"></p><div class="row"><button type="button" class="go"></button><button type="button" class="stay"></button></div></div>';
    document.body.appendChild(ov);
    const done = v => { ov.remove(); resolve(v); };
    ov.onclick = e => { if (e.target === ov) done(null); };
    ov.querySelector('h2').textContent = t('pickH'); ov.querySelector('.pp').textContent = t('pickP');
    ov.querySelector('.stay').textContent = t('shClose'); ov.querySelector('.stay').onclick = () => done(null);
    const grid = ov.querySelector('.pgrid');
    all.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pph'; b.innerHTML = '<img alt=""><i></i>'; b.querySelector('img').src = urls[p]; b.dataset.p = p; grid.appendChild(b); });
    const paint = () => {
      grid.querySelectorAll('.pph').forEach(b => { const i = chosen.indexOf(b.dataset.p); b.classList.toggle('on', i >= 0); b.querySelector('i').textContent = i >= 0 ? String(i + 1) : ''; b.classList.toggle('dim', i < 0 && chosen.length >= 4); });
      ov.querySelector('.pn').textContent = t('pickN', { n: chosen.length });
      ov.querySelector('.go').textContent = chosen.length ? t('pickGo') : t('pickNone');
    };
    grid.onclick = e => { const b = e.target.closest('.pph'); if (!b) return; const i = chosen.indexOf(b.dataset.p);
      if (i >= 0) chosen.splice(i, 1); else if (chosen.length < 4) chosen.push(b.dataset.p); paint(); };
    ov.querySelector('.go').onclick = () => done(chosen.slice());
    paint();
  });
}
async function shareNight(n, btn){
  if (!n) return;
  const picked = await pickPhotos(n);
  if (picked === null) return;
  if (btn) btn.disabled = true;
  try{
    await Promise.all([document.fonts.load('120px Caprasimo'), document.fonts.load('700 40px "DM Sans"')]).catch(() => {});
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#E20000'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#F7DF40'; starPath(x, 940, 180, 330);
    x.fillStyle = '#2356E1'; starPath(x, 985, 1350, 105);
    x.fillStyle = '#000'; [[0,0],[30,0],[0,30],[60,30],[30,60],[60,60]].forEach(([a, b]) => x.fillRect(880 + a, 1500 + b, 24, 24));
    x.fillStyle = '#fff'; x.font = '700 46px "DM Sans", sans-serif'; x.fillText('STREETDARE', 72, 130);
    x.fillStyle = '#000'; x.font = '700 40px "DM Sans", sans-serif'; x.fillText(nightDate(n), 72, 300);
    x.fillStyle = '#fff'; x.font = '120px Caprasimo, Georgia, serif';
    const words = nightName(n).split(' '); let line = '', y = 430;
    words.forEach(w => { const tl = line ? line + ' ' + w : w; if (x.measureText(tl).width > 900 && line){ x.fillText(line, 72, y); y += 130; line = w; } else line = tl; });
    x.fillText(line, 72, y);
    /* the pictures decide the layout: none, 1, 2, 3, or 4+ (four shown, "+N" on the last). Never an empty placeholder. */
    const pics = (await Promise.all(picked.slice(0, 4).map(p => urls[p] ? loadImg(urls[p]) : null))).filter(Boolean);
    const more = 0;   /* they chose exactly what goes on the picture, so no "+N" */
    const top = y + 70, L0 = 72, FW = W - 144, G = 18;
    const R = pics.length ? Math.min(640, H - 720 - top) : 0;
    const tile = (im, bx, by, bw, bh, deg) => { x.save(); x.translate(bx + bw / 2, by + bh / 2); x.rotate((deg || 0) * Math.PI / 180); x.translate(-(bx + bw / 2), -(by + bh / 2));
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(bx - 8, by - 8, bw + 16, bh + 16, 34); x.fill(); cover(x, im, bx, by, bw, bh, 28); x.restore(); };
    if (pics.length === 1) tile(pics[0], L0 + 60, top, FW - 120, R, -2);
    else if (pics.length === 2){ const w2 = (FW - G) / 2; tile(pics[0], L0, top + 20, w2, R - 40, -3); tile(pics[1], L0 + w2 + G, top, w2, R - 40, 2); }
    else if (pics.length === 3){ const wb = (FW - G) * 0.6, ws = FW - G - wb, hs = (R - G) / 2;
      tile(pics[0], L0, top, wb, R, -2); tile(pics[1], L0 + wb + G, top, ws, hs, 2); tile(pics[2], L0 + wb + G, top + hs + G, ws, hs, -1); }
    else if (pics.length >= 4){ const w2 = (FW - G) / 2, h2 = (R - G) / 2, deg = [-2, 2, 1, -1];
      pics.forEach((im, i) => tile(im, L0 + (i % 2) * (w2 + G), top + Math.floor(i / 2) * (h2 + G), w2, h2, deg[i]));
      if (more){ const bx = L0 + w2 + G + w2 - 150, by = top + h2 + G + h2 - 110; x.fillStyle = '#000'; x.beginPath(); x.roundRect(bx, by, 130, 90, 45); x.fill();
        x.fillStyle = '#fff'; x.font = '700 46px "DM Sans", sans-serif'; x.fillText('+' + more, bx + 28, by + 62); } }
    const bh = R;
    let sy = pics.length ? top + bh + 170 : top + 420;
    const stat = (num, label, col) => { x.fillStyle = col; x.font = '150px Caprasimo, Georgia, serif'; x.fillText(String(num), 72, sy);
      const nw = x.measureText(String(num)).width; x.fillStyle = '#fff'; x.font = '700 52px "DM Sans", sans-serif'; x.fillText(label, 72 + nw + 30, sy - 10); sy += 170; };
    stat(n.people, t('people'), '#F7DF40');
    stat(n.dares, t('dares'), '#000');
    x.fillStyle = '#fff'; x.font = '500 40px "DM Sans", sans-serif'; x.fillText(L === 'hu' ? 'A póló, ami megteszi az első lépést.' : L === 'es' ? 'La camiseta que da el primer paso.' : 'The shirt that makes the first step.', 72, H - 110);
    const tagTxt = '@street.dare'; x.font = '700 46px "DM Sans", sans-serif'; const tw = x.measureText(tagTxt).width;
    x.fillStyle = '#000'; x.beginPath(); x.roundRect(W - 72 - tw - 64, H - 260, tw + 64, 90, 45); x.fill();
    x.fillStyle = '#fff'; x.fillText(tagTxt, W - 72 - tw - 32, H - 200);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    showSharePicture(blob);
  }catch(e){ toast(t('err')); }
  if (btn) btn.disabled = false;
}
/* Step 1: a pop-up with what to do next. Step 2: the picture itself, as a plain image, so a long press offers "Save image". */
function shareCss(){
  if (document.getElementById('shareCss')) return;
  const st = document.createElement('style'); st.id = 'shareCss';
  st.textContent = '.snm{position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto}'
    + '.snm .box{background:var(--card,#fffdf7);color:var(--ink,#1b1412);border:2px solid var(--ink,#1b1412);border-radius:18px;box-shadow:4px 4px 0 var(--ink,#1b1412);max-width:380px;width:100%;padding:22px 20px;text-align:left}'
    + '.snm h2{margin:0 0 12px;font-size:1.35rem}.snm ol{margin:0 0 6px;padding-left:22px;line-height:1.45}.snm li{margin:0 0 8px}'
    + '.snm .row{display:flex;flex-direction:column;gap:10px;margin-top:16px}'
    + '.snm button{font:inherit;font-weight:700;border-radius:99px;padding:12px 18px;cursor:pointer;border:2px solid var(--ink,#1b1412)}'
    + '.snm .go{background:var(--red,#e20000);color:#fff}.snm .stay{background:transparent;color:var(--ink,#1b1412)}'
    + '.snm.pic .box{max-width:340px;text-align:center;padding:14px}.snm img{display:block;width:100%;height:auto;border-radius:12px;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}'
    + '.snm .hint{margin:10px 0 0;font-size:.92rem;font-weight:700}'
    + '.snm .pick{max-width:420px}.snm .pp{margin:0 0 12px}.snm .pn{margin:10px 0 0;font-weight:700;font-size:.92rem}'
    + '.snm .pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-height:52vh;overflow:auto}'
    + '.snm .pph{position:relative;padding:0;border:3px solid transparent;border-radius:12px;overflow:hidden;aspect-ratio:1;background:#eee}'
    + '.snm .pph img{width:100%;height:100%;object-fit:cover;display:block}.snm .pph.on{border-color:var(--red,#e20000)}.snm .pph.dim{opacity:.45}'
    + '.snm .pph i{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.85);border:2px solid #1b1412;font:700 .85rem/22px "DM Sans",sans-serif;font-style:normal;color:#1b1412;text-align:center}'
    + '.snm .pph.on i{background:var(--red,#e20000);color:#fff;border-color:#fff}';
  document.head.appendChild(st);
}
function showSharePicture(blob){
  shareCss();
  const url = URL.createObjectURL(blob);
  const ov = document.createElement('div'); ov.className = 'snm'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  document.body.appendChild(ov);
  const close = () => { ov.remove(); URL.revokeObjectURL(url); };
  ov.onclick = e => { if (e.target === ov) close(); };
  const steps = () => {
    ov.className = 'snm';
    ov.innerHTML = '<div class="box"><h2></h2><ol><li></li><li></li><li></li></ol><div class="row"><button type="button" class="go"></button><button type="button" class="stay"></button></div></div>';
    ov.querySelector('h2').textContent = t('shTitle');
    const li = ov.querySelectorAll('li'); li[0].textContent = t('shS1'); li[1].textContent = t('shS2'); li[2].textContent = t('shS3');
    ov.querySelector('.go').textContent = t('shShow'); ov.querySelector('.stay').textContent = t('shClose');
    ov.querySelector('.go').onclick = picture; ov.querySelector('.stay').onclick = close;
  };
  const picture = () => {
    ov.className = 'snm pic';
    ov.innerHTML = '<div class="box"><img alt=""><p class="hint"></p><div class="row"><button type="button" class="stay"></button></div></div>';
    ov.querySelector('img').src = url; ov.querySelector('.hint').textContent = t('shHint');
    ov.querySelector('.stay').textContent = t('shClose'); ov.querySelector('.stay').onclick = close;
  };
  steps();
}
function download(blob){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'streetdare-night.png'; document.body.appendChild(a); a.click(); a.remove(); }
let toastT = null;
function toast(msg, ms){ const el = $('toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms || 2600); }

/* ---------- language ---------- */
if (window.langPicker) langPicker($('lang'), () => L, code => { L = code; setLang(L); route(); });
document.documentElement.lang = L;
load().catch(() => { $('loading').textContent = t('err'); });
