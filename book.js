// The book: turns the sections of index.html into pages. Change the address here, and it changes everywhere.
const EMAIL = "hello.lifetapestry@gmail.com";
// The Formspree form that delivers every message to the address above.
// If this is ever left empty, the forms open the visitor's own email app instead.
const FORM = "https://formspree.io/f/xkjbywpj";

const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const book = $("#book"), pages = $$(".page"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
root.classList.add("js");
let one = null, leaves = [], n = 0, busy = false;      // n = how many leaves lie on the left

// ---- numbers, contents, bookmarks
const HARD = new Set(["cover", "bookplate", "back-paper", "back-cover"]), BARE = new Set(["cover", "back-cover", "bookplate", "back-paper"]);
pages.forEach((p, i) => { p.no = i - 1; });
const at = (id) => pages.findIndex((p) => p.id === id);
$("#toc").innerHTML = ["welcome", "film", "cover-maker", "guides", "memories", "moments", "left-page", "moods", "friends", "letters", "loose-threads", "calendar", "album", "safe", "how", "questions", "contact", "feedback", "privacy", "your-page"].map((id) => `<button data-go="${id}" data-n="${pages[at(id)].no}"><span>${pages[at(id)].dataset.name}</span><i></i></button>`).join("");
$("#tabs").innerHTML = [["contents", "Contents", "#c9832b"], ["cover-maker", "Look inside", "#c2356a"], ["safe", "Your privacy", "#2f6b55"], ["questions", "Questions", "#2c5f8a"], ["contact", "Write to us", "#5f4490"], ["feedback", "Feedback", "#8a2f52"]].map(([id, t, c], i) => `<button data-go="${id}" style="--c:${c};--y:${34 + i * 56}px" aria-label="${t}">${t}</button>`).join("");

// ---- build the leaves: two pages back to back on a wide screen, one page a leaf on a phone
function sew(p) {
  if (BARE.has(p.id)) return "";
  return `<svg class="sew" aria-hidden="true"><mask id="m-${p.id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="3000" height="3000"><rect class="m" pathLength="1"/></mask><rect class="t" mask="url(#m-${p.id})"/></svg><span class="num">${p.no}</span>`;
}
function face(p, side) { const f = document.createElement("div"); f.className = "face " + side; if (p) { f.append(p); f.insertAdjacentHTML("beforeend", sew(p)); f.page = p; } return f; }
function build(now) {
  const here = now ?? 0; pages.forEach((p) => p.remove()); book.textContent = ""; leaves = [];
  for (let i = 0; i < pages.length; i += one ? 1 : 2) {
    const l = document.createElement("div"); l.className = "leaf" + (HARD.has(pages[i].id) ? " hard" : "");
    l.append(face(pages[i], "f"), face(one ? null : pages[i + 1], "b")); book.append(l); leaves.push(l);
  }
  n = one ? here : Math.ceil(here / 2); rest();
}
function size() {
  const w = innerWidth, h = innerHeight - 74, small = w < 900 || w / h < 1.05, room = w > 1180 ? 150 : 64;
  const ph = small ? Math.min(h - 30, w * 1.95) : Math.min(h - 54, 940), pw = small ? Math.min(w - 26, ph * .74) : Math.min((w - room * 2) / 2, ph * .76);
  root.style.setProperty("--ph", Math.round(ph) + "px"); root.style.setProperty("--pw", Math.round(pw) + "px");
  if (small !== one) { const p = one === null ? start() : spot(); one = small; root.classList.toggle("one", one); build(p); }
}

// ---- where things lie
const last = () => one ? leaves.length - 1 : leaves.length;
const spot = () => one ? n : n === 0 ? 0 : Math.min(pages.length - 1, n * 2 - 1);
const showing = () => one ? [pages[n]] : [n && pages[n * 2 - 1], pages[n * 2]].filter(Boolean);
const spin = (a) => `perspective(${one ? 1500 : 2600}px) rotateY(${a}deg) skewY(${(-3.2 * Math.sin(-a * Math.PI / 180)).toFixed(3)}deg)`;
function rest() {
  leaves.forEach((l, i) => {
    const left = i < n; l.style.transform = left ? "perspective(2600px) rotateY(-180deg)" : "none"; l.style.zIndex = left ? i + 1 : leaves.length - i;
    l.classList.toggle("off", one ? i !== n && i !== n + 1 : left ? i < n - 2 && i !== 0 : i > n + 1 && i !== leaves.length - 1);
    if (one && left) l.classList.add("off");
    l.classList.toggle("ground", i === n || i === leaves.length - 1); l.style.setProperty("--shade", 0);
  });
  const seen = showing(); pages.forEach((p) => { p.inert = !seen.includes(p); });
  leaves.forEach((l) => $$(".face", l).forEach((f) => { if (f.page && seen.includes(f.page) && !f.classList.contains("sewn")) { f.classList.add("sewing"); setTimeout(() => f.classList.add("sewn"), 2900); } }));
  $$("video").forEach((v) => { if (!seen.includes(v.closest(".page"))) v.pause(); });
  tell(seen);
}
function tell(seen = showing()) {
  const p = n / last(); root.style.setProperty("--p", p * 100 + "%"); root.style.setProperty("--q", p);
  book.style.transform = one ? "" : n === 0 ? "translateX(-25%)" : n === last() ? "translateX(25%)" : "";
  root.classList.toggle("shut", n === 0 || n === last()); $("#prev").disabled = n === 0; $("#next").disabled = n === last();
  $("#where").textContent = seen.map((x) => x.dataset.name).join("  ·  ");
  const cur = Math.max(...seen.map((x) => pages.indexOf(x))); let on = null; $$("#tabs button").forEach((b) => { if (at(b.dataset.go) <= cur) on = b; }); $$("#tabs button").forEach((b) => b.setAttribute("aria-current", b === on));
  dispatchEvent(new Event("leaf"));   // guide.js listens
}

// ---- turning. Every turn is one smooth animation, so a finger can also hold it halfway.
function turn(i, ahead, ms = 950) {
  const l = leaves[i], K = 24, a = Array.from({ length: K + 1 }, (_, k) => { const t = ahead ? k / K : 1 - k / K; return { transform: spin(-180 * t), "--shade": Math.sin(t * Math.PI) * .75 }; });
  [l, leaves[i + 1], leaves[i - 1]].forEach((x) => x?.classList.remove("off")); l.style.zIndex = leaves.length + 5;
  return l.animate(a, { duration: calm ? 1 : ms, easing: "cubic-bezier(.42,.02,.25,1)", fill: "forwards" });
}
async function step(dir) {
  if (busy || (dir > 0 ? n === last() : n === 0)) return; busy = true; const i = dir > 0 ? n : n - 1, an = turn(i, dir > 0);
  n += dir; tell(); await an.finished.catch(() => {}); rest(); an.cancel(); busy = false; mark();
}
async function go(id) {
  const p = at(id); if (p < 0 || busy) return; const to = one ? p : Math.min(leaves.length, Math.ceil(p / 2)), d = Math.sign(to - n); if (!d) return; 
  if (Math.abs(to - n) === 1) { await step(d); return mark(id); }
  busy = true; const from = n, all = []; const count = Math.min(5, Math.abs(to - n)); // a riffle: a few pages fly past
  for (let k = 0; k < count; k++) { const i = d > 0 ? from + k : from - 1 - k; const an = turn(i, d > 0, 700); leaves[i].style.zIndex = leaves.length + 5 + k; all.push(an); await new Promise((r) => setTimeout(r, calm ? 0 : 85)); }
  n = to; tell(); await Promise.all(all.map((a) => a.finished.catch(() => {}))); rest(); all.forEach((a) => a.cancel()); busy = false; mark(id);
}
let own = false; const mark = (want) => { const p = pages[at(want)] || pages[one ? n : Math.min(pages.length - 1, n * 2)] || pages.at(-1), id = "#" + p.id; if (location.hash !== id) { own = true; try { history.replaceState(null, "", id); } catch {} own = false; } };
const start = () => Math.max(0, at(location.hash.slice(1)));
addEventListener("hashchange", () => own || go(location.hash.slice(1)));

document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (!b) return; b.dataset.go === "next" ? step(1) : go(b.dataset.go); });
$("#next").onclick = () => step(1); $("#prev").onclick = () => step(-1);
addEventListener("keydown", (e) => { if (slip.open || /INPUT|TEXTAREA|VIDEO/.test(e.target.tagName)) return; if (e.key === "ArrowRight" || e.key === "PageDown") step(1); if (e.key === "ArrowLeft" || e.key === "PageUp") step(-1); if (e.key === "Home") go("cover"); if (e.key === "End") go("back-cover"); });

// ---- pull a page with a finger or the mouse
let grab = null;
book.addEventListener("pointerdown", (e) => { if (busy || e.button || e.target.closest("button,a,input,textarea,video,summary,label")) return; grab = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener("pointermove", (e) => {
  if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
  if (!grab.an) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { grab = null; return; } if (Math.abs(dx) < 10) return; const ahead = dx < 0; if (ahead ? n === last() : n === 0) { grab = null; return; }
    busy = true; grab.ahead = ahead; grab.i = ahead ? n : n - 1; grab.an = turn(grab.i, ahead); grab.an.pause(); getSelection()?.removeAllRanges(); }
  const t = Math.min(.98, Math.max(0, (grab.ahead ? -dx : dx) / (parseFloat(getComputedStyle(root).getPropertyValue("--pw")) * (one ? .9 : 1.6)))); grab.t = t; grab.v = e.clientX - (grab.lx ?? e.clientX); grab.lx = e.clientX; grab.an.currentTime = t * 950;
});
const drop = async () => { const g = grab; grab = null; if (!g?.an) return; const on = g.t > .3 || (g.ahead ? g.v < -6 : g.v > 6); if (on) { n += g.ahead ? 1 : -1; tell(); g.an.play(); } else g.an.reverse(); await g.an.finished.catch(() => {}); rest(); g.an.cancel(); busy = false; if (on) mark(); };
addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

// ---- the cover maker, in the app's own colours
const CLOTH = { Berry: ["#8A2F52", "#5F1B37"], Rose: ["#D0607F", "#A83E60"], Honey: ["#C9832B", "#99591A"], Forest: ["#2F6B55", "#1C4838"], Ocean: ["#2C5F8A", "#1A3F61"], Plum: ["#5F4490", "#3F2A66"], Slate: ["#454D61", "#2A3040"], Linen: ["#EADDC8", "#6E4F2A"] }, mini = $("#mini");
$("#sw").innerHTML = Object.entries(CLOTH).map(([k, [c]], i) => `<button type="button" aria-label="${k}" aria-pressed="${!i}" style="background:${c}"></button>`).join("");
$("#sw").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const k = b.ariaLabel || b.getAttribute("aria-label"), [c, d] = CLOTH[k]; $$("#sw button").forEach((x) => x.setAttribute("aria-pressed", x === b)); mini.style.setProperty("--c", c); mini.style.setProperty("--d", d); mini.style.setProperty("--k", k === "Linen" ? "#5B4327" : "#FFF3DE"); };
$("#who").oninput = (e) => { const v = e.target.value.trim(); $("#mN").textContent = v || "you"; $("#mL").textContent = ([...v][0] || "").toLocaleUpperCase(); };

// ---- letters, the guest book and the launch slip. Every message says which one it is.
root.classList.add(FORM ? "by-form" : "by-mail");
$$(".mail").forEach((a) => { a.href = "mailto:" + EMAIL; a.textContent = EMAIL; });
const slip = $("#slip");
document.addEventListener("click", (e) => { if (e.target.closest("[data-slip]")) { slip.classList.remove("done"); $(".said", slip).textContent = ""; slip.showModal(); } if (e.target === slip || e.target.closest(".shut-slip")) slip.close(); });
$$("form").forEach((f) => {
  f.insertAdjacentHTML("beforeend", '<input class="trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">');   // only robots fill this in
  f.onsubmit = async (e) => {
    e.preventDefault(); const said = $(".said", f), btn = $(".btn", f), d = Object.fromEntries([...new FormData(f)].filter(([, v]) => v.trim())), subject = f.dataset.kind + (d.about ? ": " + d.about : "");
    if (!FORM) {
      const body = f.closest("#slip") ? `Please tell me when LifeTapestry is ready. My email: ${d.email}` : [d.message, "", d.name && "From: " + d.name, d.email && "Email: " + d.email, d.device && "Device: " + d.device].filter((x) => x !== undefined).join("\n");
      said.textContent = `Your email app should open with this ready. Press send there. If it doesn’t open, write to ${EMAIL}.`;
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; return;
    }
    btn.disabled = true; said.textContent = "Sending…";
    try {
      const r = await fetch(FORM, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ kind: f.dataset.kind, _subject: subject, ...d }) }); if (!r.ok) throw r.status;
      f.reset(); said.textContent = f.closest("#slip") ? "You’re on the list." : "It arrived. Thank you for writing."; if (f.closest("#slip")) slip.classList.add("done");
    } catch { said.textContent = `That didn’t go through, and your words are still here. Try again, or write to ${EMAIL}.`; }
    btn.disabled = false;
  };
});
addEventListener("resize", size); size(); book.classList.add("ready");
