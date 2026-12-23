import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocs, setDoc, addDoc, writeBatch, collection, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

if (window.top !== window.self) { document.documentElement.remove(); throw new Error("Framing blocked"); }
const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const $ = s => document.querySelector(s);
const h = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) n === "text" ? e.textContent = v : e.setAttribute(n, v); e.append(...k); return e; };
const say = (t, bad) => { const m = $("#msg"); if (m) { m.textContent = t; m.className = "msg" + (bad ? " err" : ""); } };
const rupee = p => p > 0 ? "₹" + p : "Free";
const CATS = ["Class 5–8", "Class 9–10", "Class 11–12", "JEE", "NEET", "Other"];
const okUrl = u => typeof u === "string" && /^https:\/\/[^\s"'<>]+$/.test(u);
const tagOf = b => (b.kind === "notes" ? "Notes" : "Batch") + " · " + b.category;
const form = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
let isAdmin = false;

// Theme: Light / Dark / Auto (system)
const dark = matchMedia("(prefers-color-scheme: dark)");
const setTheme = t => {
  try { localStorage.setItem("gv_theme", t); } catch (e) {}
  const d = document.documentElement; d.dataset.pref = t; d.dataset.theme = t === "system" ? (dark.matches ? "dark" : "light") : t;
  $("#theme").textContent = { light: "☀ Light", dark: "☾ Dark", system: "◐ Auto" }[t];
};
$("#theme").onclick = () => setTheme({ system: "light", light: "dark", dark: "system" }[document.documentElement.dataset.pref]);
dark.addEventListener("change", () => document.documentElement.dataset.pref === "system" && setTheme("system"));
setTheme(document.documentElement.dataset.pref || "system");
$("#menu").onclick = () => $("nav").classList.toggle("open");
$("#yr").textContent = new Date().getFullYear();

const card = (id, b) => h("a", { class: "card", href: "batches.html?id=" + encodeURIComponent(id) }, h("div", { class: "tag", text: tagOf(b) }), h("h3", { text: b.title }), h("p", { text: (b.description || "").slice(0, 110) }), h("div", { class: "price", text: rupee(b.price) }));
const showCards = (el, list, empty) => el.replaceChildren(...(list.length ? list.map(([i, b]) => card(i, b)) : [h("p", { text: empty })]));
const loadBatches = async () => (await getDocs(query(collection(db, "batches"), where("published", "==", true)))).docs.map(d => [d.id, d.data()]);

async function detail(id, user) {
  $("#browse").hidden = true; $("#list").hidden = true;
  const box = $("#detail"); box.hidden = false;
  const snap = await getDoc(doc(db, "batches", id));
  if (!snap.exists() || (!snap.data().published && !isAdmin)) return box.replaceChildren(h("p", { text: "This item was not found." }));
  const b = snap.data(); document.title = b.title + " | GYANVERGE";
  const area = h("div");
  box.replaceChildren(h("div", { class: "tag", text: tagOf(b) }), h("h1", { text: b.title }), h("p", { text: b.description || "" }), h("div", { class: "price", text: rupee(b.price) }), area);
  const lessons = async () => {
    const ls = (await getDocs(query(collection(db, "batches", id, "lessons"), orderBy("order")))).docs.map(d => d.data()).filter(l => okUrl(l.url));
    area.replaceChildren(h("h2", { text: b.kind === "notes" ? "Your notes" : "Lessons" }), ...(ls.length ? ls.map(l => h("p", {}, h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: ({ video: "▶ ", pdf: "📄 " }[l.type] || "🔗 ") + l.title }))) : [h("p", { text: "Lessons will be added soon." })]));
  };
  if (!(b.price > 0) || isAdmin) return lessons();
  if (!user) return area.replaceChildren(h("a", { class: "btn p", href: "login.html?next=" + encodeURIComponent("batches.html?id=" + id), text: "Log in to buy" }));
  if ((await getDoc(doc(db, "enrollments", user.uid + "_" + id))).exists()) return lessons();
  const mine = (await getDocs(query(collection(db, "payments"), where("uid", "==", user.uid)))).docs.map(d => d.data()).filter(p => p.batchId === id);
  if (mine.some(p => p.status === "pending")) return area.replaceChildren(h("div", { class: "box", text: "Your payment is waiting for verification. Access opens as soon as GYANVERGE approves it." }));
  let s = {}; try { s = (await getDoc(doc(db, "settings", "payment"))).data() || {}; } catch (e) {}
  if (!s.upiId) return area.replaceChildren(h("p", { text: "Payments are not open yet. Please contact GYANVERGE on WhatsApp." }));
  const link = `upi://pay?pa=${s.upiId}&pn=${encodeURIComponent(s.payee || "GYANVERGE")}&am=${b.price}&cu=INR&tn=${encodeURIComponent("GYANVERGE " + b.title).slice(0, 40)}`;
  const qr = h("img", { src: "upi-qr.png", alt: "UPI QR code" }); qr.onerror = () => qr.remove();
  const f = h("form", {}, h("label", { text: "UPI transaction ID (UTR) from your payment app" }, h("input", { name: "utr", required: "", pattern: "[A-Za-z0-9]{8,30}", maxlength: "30", autocomplete: "off" })), h("button", { class: "btn p", text: "I have paid, submit for verification" }));
  f.onsubmit = async e => {
    const d = form(e), btn = f.querySelector("button"); btn.disabled = true;
    try { await addDoc(collection(db, "payments"), { uid: user.uid, email: user.email, batchId: id, batchTitle: b.title, amount: b.price, utr: d.utr.trim(), status: "pending", createdAt: serverTimestamp() }); detail(id, user); }
    catch (x) { say("Could not submit. Check the transaction ID and try again.", true); btn.disabled = false; }
  };
  area.replaceChildren(h("div", { class: "box" }, ...(mine.some(p => p.status === "rejected") ? [h("p", { class: "err", text: "Your last payment could not be verified. Check the transaction ID or contact us on WhatsApp." })] : []), h("p", { text: `1. Pay exactly ${rupee(b.price)} to UPI ID ${s.upiId}.` }), h("a", { class: "btn p", href: link, text: "Pay with UPI app" }), qr, h("p", { text: "2. Enter the transaction ID below. 3. Access opens after GYANVERGE verifies the payment." }), f));
}

const pages = {
  home: async () => showCards($("#list"), (await loadBatches()).slice(0, 6), "New batches are being prepared. Check back soon."),
  batches: async user => {
    const p = new URLSearchParams(location.search), id = p.get("id"), cat = p.get("cat"), kind = p.get("kind");
    if (id) return detail(id, user);
    $("#filters").replaceChildren(...[["All", ""], ...CATS.map(c => [c, c])].map(([t, c]) => h("a", { href: c ? "batches.html?cat=" + encodeURIComponent(c) : "batches.html", class: (cat || "") === c ? "on" : "", text: t })));
    showCards($("#list"), (await loadBatches()).filter(([, b]) => (!cat || b.category === cat) && (!kind || b.kind === kind)), "Nothing here yet.");
  },
  login: async user => {
    const next = new URLSearchParams(location.search).get("next") || "";
    if (user) return location.replace(/^(dashboard|batches|index|admin)\.html(\?id=[\w-]+)?$/.test(next) ? next : "dashboard.html");
    document.querySelectorAll("[data-tab]").forEach(t => t.onclick = () => ["si", "rg"].forEach(i => $("#" + i).hidden = i !== t.dataset.tab));
    $("#si").onsubmit = async e => { const d = form(e); try { const c = await signInWithEmailAndPassword(auth, d.email.trim(), d.password); if (!c.user.emailVerified) { await sendEmailVerification(c.user).catch(() => {}); await signOut(auth); say("Please verify your email first. We sent the link again; check spam too.", true); } } catch (x) { say("Sign-in failed. Check your email and password.", true); } };
    $("#rg").onsubmit = async e => {
      const d = form(e);
      try {
        const c = await createUserWithEmailAndPassword(auth, d.email.trim(), d.password);
        await sendEmailVerification(c.user);
        try { await setDoc(doc(db, "profiles", c.user.uid), { learnerName: d.learner.trim(), gradeLevel: d.grade, guardianEmail: c.user.email, role: "student", createdAt: serverTimestamp() }); } catch (x) {}
        await signOut(auth); e.target.reset(); say("Account created. Open the verification email sent to the parent/guardian address, verify it, then log in.");
      } catch (x) { say(x.code === "auth/email-already-in-use" ? "This email already has an account. Log in instead." : "Could not create the account. Use a valid email and a password of 8+ characters.", true); }
    };
    $("#rs").onclick = async () => { const em = $("#siEmail").value.trim(); if (!em) return say("Enter your email first.", true); try { await sendPasswordResetEmail(auth, em); } catch (x) {} say("If an account exists, a reset email has been sent."); };
  },
  dashboard: async user => {
    if (!user) return location.replace("login.html?next=dashboard.html");
    $("#hi").textContent = user.email;
    const ids = (await getDocs(query(collection(db, "enrollments"), where("uid", "==", user.uid)))).docs.map(d => d.data().batchId);
    const bs = (await Promise.all(ids.map(async i => [i, (await getDoc(doc(db, "batches", i)).catch(() => null))?.data()]))).filter(x => x[1]);
    showCards($("#mine"), bs, "No paid batches or notes yet. Explore the catalogue.");
    const ps = (await getDocs(query(collection(db, "payments"), where("uid", "==", user.uid)))).docs.map(d => d.data());
    $("#pays").replaceChildren(...(ps.length ? ps.map(p => h("p", { text: `${p.batchTitle} · ₹${p.amount} · ${p.status}` })) : [h("p", { text: "No payments yet." })]));
  },
  admin: async user => {
    const ok = !!user && isAdmin; $("#adminBody").hidden = !ok; $("#denied").hidden = ok; if (!ok) return;
    const fill = (el, l) => el.replaceChildren(...l.map(([v, t]) => h("option", { value: v, text: t })));
    fill($("#bCat"), CATS.map(c => [c, c]));
    const refresh = async () => fill($("#lB"), (await getDocs(collection(db, "batches"))).docs.map(d => [d.id, d.data().title]));
    const pay = async () => {
      const ds = (await getDocs(query(collection(db, "payments"), where("status", "==", "pending")))).docs;
      $("#pending").replaceChildren(...(ds.length ? ds.map(d => {
        const p = d.data(), row = h("div", { class: "box" }, h("p", { text: `${p.email} · ${p.batchTitle} · ₹${p.amount} · UTR ${p.utr}` }));
        [["Approve", "approved", "btn p"], ["Reject", "rejected", "btn"]].forEach(([t, st, c]) => {
          const b = h("button", { class: c, text: t });
          b.onclick = async () => { b.disabled = true; const wb = writeBatch(db); wb.update(d.ref, { status: st }); if (st === "approved") wb.set(doc(db, "enrollments", p.uid + "_" + p.batchId), { uid: p.uid, batchId: p.batchId, createdAt: serverTimestamp() }); await wb.commit(); pay(); };
          row.append(b, " ");
        });
        return row;
      }) : [h("p", { text: "No payments waiting." })]));
    };
    const s = (await getDoc(doc(db, "settings", "payment"))).data() || {}; $("#sUpi").value = s.upiId || ""; $("#sName").value = s.payee || "";
    $("#fSet").onsubmit = async e => { const d = form(e); if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(d.upi.trim())) return say("Enter a valid UPI ID like name@bank.", true); await setDoc(doc(db, "settings", "payment"), { upiId: d.upi.trim(), payee: d.payee.trim().slice(0, 40) }); say("Payment settings saved."); };
    $("#fB").onsubmit = async e => { const d = form(e), price = Number(d.price); if (!(price >= 0)) return say("Enter a valid price.", true); await addDoc(collection(db, "batches"), { title: d.title.trim(), kind: d.kind, category: d.category, price, description: d.description.trim(), published: !!d.published, createdAt: serverTimestamp() }); e.target.reset(); say("Saved. It now appears in the catalogue."); refresh(); };
    $("#fL").onsubmit = async e => { const d = form(e); if (!okUrl(d.url.trim())) return say("The link must start with https://", true); await addDoc(collection(db, "batches", d.batch, "lessons"), { title: d.title.trim(), type: d.type, url: d.url.trim(), order: Number(d.order) || 1 }); e.target.reset(); say("Lesson added."); };
    await Promise.all([refresh(), pay()]);
  }
};

onAuthStateChanged(auth, async u => {
  const user = u && u.emailVerified ? u : null, a = $("#auth");
  a.textContent = user ? "Sign out" : "Log in";
  a.onclick = () => user ? signOut(auth).then(() => location.replace("index.html")) : location.assign("login.html");
  isAdmin = false;
  if (user) { try { isAdmin = (await getDoc(doc(db, "admins", user.uid))).exists(); } catch (e) {} }
  $("#adminLink").hidden = !isAdmin;
  try { await pages[document.body.dataset.page]?.(user); } catch (e) { console.warn(e.code || e.message); say("Something went wrong. Please refresh and try again.", true); }
});
