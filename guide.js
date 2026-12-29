// The four guides stand on the desk, just before the "next" arrow. Each one knows a part of the book:
// tap them for a word about the open page, a place to go, or the whole tour. Loaded after book.js.
{
const NAME = { tara: "Tara", chithi: "Chithi", dalle: "Dalle", saya: "Saya" }, FRAMES = { rest: 48, hello: 26, talk: 36 };
// page: [who knows it, what they say there]
const SAY = {
  cover: ["tara", "Tap the gold ribbon to open the book."], bookplate: ["tara", "Press play on the right. It’s the whole idea in a minute and a half."], welcome: ["tara", "Press play. It’s the whole idea in a minute and a half."],
  film: ["tara", "This one is just for the feeling. Turn your sound on."], contents: ["tara", "Tap any line, and the pages fly there."], "cover-maker": ["tara", "Type your name and pick a cloth. It’s yours to play with."], guides: ["tara", "That’s us! In the app, you pick the one you like."],
  memories: ["tara", "A photo and a few words. That’s all a memory needs."], moments: ["tara", "For busy days. Thirty seconds, and today is saved."], "left-page": ["tara", "Your page, your mess. Put things anywhere."], moods: ["tara", "One tap, and the whole book changes its light."],
  friends: ["chithi", "My favourite part. Your friends write, and I bring it home."], letters: ["chithi", "I keep these sealed. No peeking, not even you."],
  "loose-threads": ["dalle", "Some words stay just with you. I guard them."], calendar: ["dalle", "I tie a thread around the days you shouldn’t forget."], album: ["dalle", "Now you can hold it in your hands."], safe: ["dalle", "Your book lives with you. Nobody else has it."],
  how: ["saya", "Five small steps. You can do this!"], questions: ["saya", "Tap a question to see the answer."], contact: ["chithi", "Write to us. I’ll carry it."], feedback: ["saya", "Be honest. We can take it!"], privacy: ["dalle", "The serious page, in plain words."],
  "your-page": ["saya", "Go on, try one line."], "last-page": ["saya", "You reached the end! Now start yours."], "back-paper": ["saya", "You reached the end! Now start yours."], "back-cover": ["saya", "Read it again? I would."]
};
const PLACES = [["tara", "memories", "Look inside the app"], ["chithi", "friends", "Friends and letters"], ["dalle", "loose-threads", "Private and safe"], ["saya", "how", "How to begin"]];
const TOUR = [["welcome", "tara", "Here’s the whole idea in a minute and a half. Press play, or come back to it later."], ["memories", "tara", "It starts small: a photo, a date, a few words."], ["left-page", "tara", "Every chapter has a page you can decorate yourself."], ["friends", "chithi", "Friends can write in your book, even without the app."], ["letters", "chithi", "And you can write to yourself, years from now."], ["loose-threads", "dalle", "This corner is locked. Only you have the password."], ["album", "dalle", "When you’re ready, print it all as an album."], ["safe", "dalle", "Everything lives on your own device."], ["how", "saya", "That’s it! Starting takes five small steps."]];

const bar = $("#bar"), me = document.createElement("button"), bubble = document.createElement("div"); me.id = "pal"; me.type = "button"; bubble.id = "say"; bubble.hidden = true; bubble.setAttribute("role", "region");
bar.insertBefore(me, $("#next")); document.body.append(bubble); me.innerHTML = "<i></i>";
let who = "", stop = -1, back = 0; const sprite = me.firstChild, ready = new Map();
// A clip is loaded once and only when it is needed. Until then the still picture stands in.
const load = (w, c) => { const k = `${w}-${c}`; if (!ready.has(k)) { const i = new Image(); i.src = `assets/guide/${k}.webp`; ready.set(k, i.decode().then(() => i.src, () => "")); } return ready.get(k); };
let want = ""; async function act(clip, times = 1) {
  const w = who, k = want = w + clip + Math.random(); clearTimeout(back); const src = await load(w, clip); if (want !== k) return; if (!src) { sprite.style.cssText = `background:url(assets/guide-${w}.webp) center/contain no-repeat`; return; }
  const n = FRAMES[clip], s = n / 15; sprite.style.cssText = `background-image:url(${src});background-size:${n}00% 100%;animation:${calm ? "none" : `pal ${s}s steps(${n},jump-none) ${clip === "rest" ? "infinite" : times}`}`;
  if (clip !== "rest") back = setTimeout(() => act("rest"), s * times * 1000 - 30);
}
function be(w, clip) { const fresh = w !== who; who = w; me.setAttribute("aria-label", `${NAME[w]}, your guide. Where shall we go?`); if (fresh) { me.classList.remove("hop"); void me.offsetWidth; me.classList.add("hop"); } if (clip || fresh) act(clip || "hello"); }
const button = (to, text, kind = "") => `<button type="button" class="${kind}" data-to="${to}">${text}</button>`;
function open(words, buttons, talk = 2) { bubble.innerHTML = `<button type="button" class="shut-say" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><b>${NAME[who]}</b><p aria-live="polite">${words}</p>${buttons}`; bubble.hidden = false; bubble.className = ""; void bubble.offsetWidth; bubble.classList.add("up"); bubble.setAttribute("aria-label", NAME[who] + " says"); me.setAttribute("aria-expanded", "true"); act("talk", talk); }
function close() { bubble.hidden = true; stop = -1; me.setAttribute("aria-expanded", "false"); }
const here = () => { const s = showing(); return SAY[(s.find((p) => p.id !== "contents" && p.id !== "bookplate") || s[0])?.id] || SAY.cover; };
function menu() { const [w, words] = here(); be(w, "talk"); open(words, `<div class="to">${PLACES.map(([p, id, t]) => `<button type="button" data-to="${id}"><img src="assets/guide-${p}.webp" alt="">${t}</button>`).join("")}</div>${button("tour", "Show me around", "main")}`); }
const settled = async () => { while (busy) await new Promise((r) => setTimeout(r, 60)); };
async function visit(i) {
  if (i >= TOUR.length) return close(); stop = i; const [id, w, words] = TOUR[i], end = i === TOUR.length - 1; bubble.hidden = true; await settled(); await go(id); await settled(); if (stop !== i) return;
  be(w); open(words, `<div class="walk"><span>${i + 1} of ${TOUR.length}</span>${end ? button("close", "Thank you!", "main") : button("on", "Next", "main")}</div>`);
}
me.onclick = () => bubble.hidden ? menu() : close();
bubble.onclick = async (e) => { const b = e.target.closest("button"), to = b?.dataset.to; if (!b) return; if (!to || to === "close") { close(); return me.focus({ preventScroll: true }); } if (to === "tour") return visit(0); if (to === "on") return visit(stop + 1); close(); await settled(); go(to); };
addEventListener("keydown", (e) => { if (e.key === "Escape" && !bubble.hidden) { close(); me.focus({ preventScroll: true }); } });
document.addEventListener("pointerdown", (e) => { if (!bubble.hidden && stop < 0 && !e.target.closest("#say,#pal")) close(); });
// The guide who knows the open page comes to the desk. A page turned by hand ends the tour.
addEventListener("leaf", () => { if (stop >= 0) { if (!bubble.hidden) close(); return; } if (!bubble.hidden) close(); be(here()[0]); });
be(here()[0], "rest");
// One hello, on the first visit only.
let met = true; try { met = localStorage.getItem("met"); localStorage.setItem("met", "1"); } catch {}
if (!met && !location.hash) setTimeout(() => { if (bubble.hidden && !n && !slip.open) { be("tara", "talk"); open("Hi, I’m Tara! Shall I show you around?", `<div class="walk">${button("close", "I’ll look myself")}${button("tour", "Yes, please", "main")}</div>`, 1); bubble.classList.add("hello"); } }, 1600);
}
