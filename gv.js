import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, writeBatch, collection, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

if (window.top !== window.self) { document.documentElement.remove(); throw new Error("Framing blocked"); }
const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const $ = s => document.querySelector(s);
const h = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) n === "text" ? e.textContent = v : e.setAttribute(n, v); e.append(...k); return e; };
const say = (t, bad) => { const m = $("#msg"); if (m) { m.textContent = t; m.className = "msg" + (bad ? " err" : ""); } };
const rupee = p => p > 0 ? "₹" + p : t("Free");
const CATS = ["Class 5–8", "Class 9–10", "Class 11–12", "JEE", "NEET", "Other"];
const okUrl = u => typeof u === "string" && /^https:\/\/[^\s"'<>]+$/.test(u);
const tagOf = b => (b.kind === "notes" ? t("Notes") : t("Batch")) + " · " + b.category;
const form = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
let isAdmin = false;
const HI = {"Live": "लाइव", "About": "हमारे बारे में", "Install app": "ऐप इंस्टॉल करें", "How it works": "यह कैसे काम करता है", "Pick a batch": "बैच चुनें", "Browse free and paid batches for your class or exam.": "अपनी कक्षा या परीक्षा के लिए मुफ़्त और पेड बैच देखें।", "Learn and practise": "सीखें और अभ्यास करें", "Watch lessons, read notes and take tests.": "लेसन देखें, नोट्स पढ़ें और टेस्ट दें।", "Ask doubts": "डाउट पूछें", "Get answers from a teacher inside your account.": "अपने अकाउंट में ही शिक्षक से जवाब पाएँ।", "Live classes": "लाइव क्लास", "Live now": "अभी लाइव", "Upcoming": "आने वाली", "Join class": "क्लास में जुड़ें", "Watch here": "यहीं देखें", "No live classes scheduled. Check back soon.": "अभी कोई लाइव क्लास तय नहीं है। जल्द देखें।", "Log in to see live classes of your paid batches.": "अपने पेड बैच की लाइव क्लास देखने के लिए लॉग इन करें।", "Contact GYANVERGE": "GYANVERGE से संपर्क करें", "Send a parent enquiry": "अभिभावक पूछताछ भेजें", "Parent / guardian name": "अभिभावक का नाम", "What do you need help with?": "आपको किस चीज़ में मदद चाहिए?", "Send on WhatsApp": "WhatsApp पर भेजें", "Send by email": "ईमेल से भेजें", "Learner class": "विद्यार्थी की कक्षा", "This website stores nothing. Your app opens with the message ready for you to send.": "यह वेबसाइट कुछ भी सेव नहीं करती। आपका ऐप संदेश तैयार करके खुलेगा, आप बस भेज दें।", "Batches": "बैच", "Notes": "नोट्स", "Batch": "बैच", "Doubts": "डाउट्स", "My learning": "मेरी पढ़ाई", "Log in": "लॉग इन", "Sign out": "साइन आउट", "Learn with a plan.": "योजना के साथ पढ़ें।", "Score with confidence.": "आत्मविश्वास के साथ अंक पाएँ।", "Batches, notes and practice for Classes 5–12 and competitive exams. Start with free lessons and upgrade when you are ready.": "कक्षा 5–12 और प्रतियोगी परीक्षाओं के लिए बैच, नोट्स और अभ्यास। मुफ़्त लेसन से शुरू करें, तैयार होने पर आगे बढ़ें।", "Explore all batches": "सभी बैच देखें", "Featured": "चुने हुए बैच", "Batches and notes": "बैच और नोट्स", "All": "सभी", "Nothing here yet.": "अभी यहाँ कुछ नहीं है।", "New batches are being prepared. Check back soon.": "नए बैच तैयार हो रहे हैं। जल्द ही देखें।", "Log in to buy": "खरीदने के लिए लॉग इन करें", "Free": "मुफ़्त", "Lessons": "लेसन", "Your notes": "आपके नोट्स", "Lessons will be added soon.": "लेसन जल्द जोड़े जाएँगे।", "Your payment is waiting for verification. Access opens as soon as GYANVERGE approves it.": "आपका भुगतान जाँच के लिए लंबित है। GYANVERGE की मंज़ूरी मिलते ही एक्सेस खुल जाएगा।", "Pay with UPI app": "UPI ऐप से भुगतान करें", "1. Pay exactly {p} to UPI ID {u}.": "1. UPI ID {u} पर ठीक {p} का भुगतान करें।", "2. Enter the transaction ID below. 3. Access opens after GYANVERGE verifies the payment.": "2. नीचे ट्रांज़ैक्शन ID डालें। 3. भुगतान की जाँच के बाद एक्सेस खुल जाएगा।", "UPI transaction ID (UTR) from your payment app": "पेमेंट ऐप में दिखने वाली UPI ट्रांज़ैक्शन ID (UTR)", "I have paid, submit for verification": "मैंने भुगतान कर दिया, जाँच के लिए भेजें", "Create account": "खाता बनाएँ", "Parent / guardian email": "अभिभावक का ईमेल", "Password": "पासवर्ड", "Forgot password?": "पासवर्ड भूल गए?", "Learner first name": "विद्यार्थी का नाम", "Class": "कक्षा", "Choose": "चुनें", "Password (8+ characters)": "पासवर्ड (8+ अक्षर)", "I am the learner's parent or legal guardian.": "मैं विद्यार्थी का अभिभावक हूँ।", "My batches and notes": "मेरे बैच और नोट्स", "My results": "मेरे नतीजे", "My payments": "मेरे भुगतान", "No paid batches or notes yet. Explore the catalogue.": "अभी कोई खरीदा हुआ बैच या नोट्स नहीं है। कैटलॉग देखें।", "No payments yet.": "अभी कोई भुगतान नहीं।", "No test results yet.": "अभी कोई टेस्ट नतीजा नहीं।", "pending": "जाँच जारी", "approved": "मंज़ूर", "rejected": "अस्वीकृत", "Privacy": "गोपनीयता", "Contact": "संपर्क", "Ask a doubt": "डाउट पूछें", "Subject": "विषय", "Your question": "आपका सवाल", "Send doubt": "डाउट भेजें", "Your doubts": "आपके डाउट्स", "No doubts yet.": "अभी कोई डाउट नहीं।", "Doubt sent. A teacher will reply here.": "डाउट भेज दिया गया। शिक्षक का जवाब यहीं मिलेगा।", "Could not send. Please try again.": "भेजा नहीं जा सका। कृपया फिर कोशिश करें।", "Waiting for a teacher's answer.": "शिक्षक के उत्तर की प्रतीक्षा है।", "Answer:": "उत्तर:", "Submit test": "टेस्ट जमा करें", "You scored {s} out of {n}.": "आपने {n} में से {s} अंक पाए।", "Log in to save your results.": "नतीजे सेव करने के लिए लॉग इन करें।", "Correct answer: ": "सही उत्तर: ", "This test was not found or is locked.": "यह टेस्ट नहीं मिला या लॉक है।", "Back to the batch": "बैच पर वापस जाएँ"};
let lang = "en"; try { lang = localStorage.getItem("gv_lang") === "hi" ? "hi" : "en"; } catch (e) {}
const t = (s, v = {}) => ((lang === "hi" && HI[s]) || s).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const byNew = (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
const ytId = u => { const m = String(u).match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/); return m && m[1]; };
const watch = (box, url) => { const id = ytId(url); if (!id) return false; box.replaceChildren(h("iframe", { src: "https://www.youtube-nocookie.com/embed/" + id + "?rel=0", title: "Video player", allow: "accelerometer; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "", referrerpolicy: "strict-origin-when-cross-origin", loading: "lazy" })); box.scrollIntoView({ behavior: "smooth", block: "center" }); return true; };
if (lang === "hi") {
  document.documentElement.lang = "hi";
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), ns = [];
  while (w.nextNode()) ns.push(w.currentNode);
  ns.forEach(n => { const k = n.nodeValue.trim(); if (HI[k]) n.nodeValue = n.nodeValue.replace(k, HI[k]); });
}
$("#lang").textContent = lang === "hi" ? "English" : "हिन्दी";
$("#lang").onclick = () => { try { localStorage.setItem("gv_lang", lang === "hi" ? "en" : "hi"); } catch (e) {} location.reload(); };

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
    const player = h("div", { class: "player" });
    const ts = (await getDocs(collection(db, "batches", id, "tests")).catch(() => ({ docs: [] }))).docs.map(d => h("p", {}, h("a", { href: "test.html?b=" + encodeURIComponent(id) + "&t=" + encodeURIComponent(d.id), text: "📝 " + d.data().title })));
    area.replaceChildren(h("h2", { text: b.kind === "notes" ? t("Your notes") : t("Lessons") }), player, ...(ls.length ? ls.map(l => { const a = h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: ({ video: "▶ ", pdf: "📄 " }[l.type] || "🔗 ") + l.title }); a.onclick = ev => { if (l.type === "video" && watch(player, l.url)) ev.preventDefault(); }; return h("p", {}, a); }) : [h("p", { text: t("Lessons will be added soon.") })]), ...ts);
  };
  if (!(b.price > 0) || isAdmin) return lessons();
  if (!user) return area.replaceChildren(h("a", { class: "btn p", href: "login.html?next=" + encodeURIComponent("batches.html?id=" + id), text: t("Log in to buy") }));
  if ((await getDoc(doc(db, "enrollments", user.uid + "_" + id))).exists()) return lessons();
  const mine = (await getDocs(query(collection(db, "payments"), where("uid", "==", user.uid)))).docs.map(d => d.data()).filter(p => p.batchId === id);
  if (mine.some(p => p.status === "pending")) return area.replaceChildren(h("div", { class: "box", text: t("Your payment is waiting for verification. Access opens as soon as GYANVERGE approves it.") }));
  let s = {}; try { s = (await getDoc(doc(db, "settings", "payment"))).data() || {}; } catch (e) {}
  if (!s.upiId) return area.replaceChildren(h("p", { text: "Payments are not open yet. Please contact GYANVERGE on WhatsApp." }));
  const link = `upi://pay?pa=${s.upiId}&pn=${encodeURIComponent(s.payee || "GYANVERGE")}&am=${b.price}&cu=INR&tn=${encodeURIComponent("GYANVERGE " + b.title).slice(0, 40)}`;
  const qr = h("img", { src: "upi-qr.png", alt: "UPI QR code" }); qr.onerror = () => qr.remove();
  const f = h("form", {}, h("label", { text: t("UPI transaction ID (UTR) from your payment app") }, h("input", { name: "utr", required: "", pattern: "[A-Za-z0-9]{8,30}", maxlength: "30", autocomplete: "off" })), h("button", { class: "btn p", text: t("I have paid, submit for verification") }));
  f.onsubmit = async e => {
    const d = form(e), btn = f.querySelector("button"); btn.disabled = true;
    try { await addDoc(collection(db, "payments"), { uid: user.uid, email: user.email, batchId: id, batchTitle: b.title, amount: b.price, utr: d.utr.trim(), status: "pending", createdAt: serverTimestamp() }); detail(id, user); }
    catch (x) { say("Could not submit. Check the transaction ID and try again.", true); btn.disabled = false; }
  };
  area.replaceChildren(h("div", { class: "box" }, ...(mine.some(p => p.status === "rejected") ? [h("p", { class: "err", text: "Your last payment could not be verified. Check the transaction ID or contact us on WhatsApp." })] : []), h("p", { text: t("1. Pay exactly {p} to UPI ID {u}.", { p: rupee(b.price), u: s.upiId }) }), h("a", { class: "btn p", href: link, text: t("Pay with UPI app") }), qr, h("p", { text: t("2. Enter the transaction ID below. 3. Access opens after GYANVERGE verifies the payment.") }), f));
}

const parseQs = txt => String(txt).trim().split(/\n\s*\n/).map(b => {
  const q = { q: "", o: [], a: -1, e: "" };
  b.split("\n").map(l => l.trim()).filter(Boolean).forEach(l => {
    let m;
    if ((m = l.match(/^Q:\s*(.+)/i))) q.q = m[1];
    else if ((m = l.match(/^[A-F][).]\s*(.+?)(\*?)$/))) { q.o.push(m[1].trim()); if (m[2]) q.a = q.o.length - 1; }
    else if ((m = l.match(/^E:\s*(.+)/i))) q.e = m[1];
  });
  return q;
});
const validQ = q => q.q && q.o.length >= 2 && q.o.length <= 6 && q.a >= 0;

const pages = {
  home: async () => showCards($("#list"), (await loadBatches()).slice(0, 6), t("New batches are being prepared. Check back soon.")),
  batches: async user => {
    const p = new URLSearchParams(location.search), id = p.get("id"), cat = p.get("cat"), kind = p.get("kind");
    if (id) return detail(id, user);
    $("#filters").replaceChildren(...[[t("All"), ""], ...CATS.map(c => [c, c])].map(([t, c]) => h("a", { href: c ? "batches.html?cat=" + encodeURIComponent(c) : "batches.html", class: (cat || "") === c ? "on" : "", text: t })));
    const all = (await loadBatches()).filter(([, b]) => (!cat || b.category === cat) && (!kind || b.kind === kind));
    const draw = () => showCards($("#list"), all.filter(([, b]) => b.title.toLowerCase().includes($("#q").value.trim().toLowerCase())), t("Nothing here yet."));
    $("#q").oninput = draw; draw();
  },
  login: async user => {
    const next = new URLSearchParams(location.search).get("next") || "";
    if (user) return location.replace(/^(dashboard|batches|index|admin|doubts)\.html(\?id=[\w-]+)?$/.test(next) ? next : "dashboard.html");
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
    showCards($("#mine"), bs, t("No paid batches or notes yet. Explore the catalogue."));
    const rs = (await getDocs(query(collection(db, "results"), where("uid", "==", user.uid)))).docs.map(d => d.data()).sort(byNew);
    $("#res").replaceChildren(...(rs.length ? rs.map(x => h("p", { text: `${x.testTitle} · ${x.score}/${x.total}` })) : [h("p", { text: t("No test results yet.") })]));
    const ps = (await getDocs(query(collection(db, "payments"), where("uid", "==", user.uid)))).docs.map(d => d.data());
    $("#pays").replaceChildren(...(ps.length ? ps.map(p => h("p", { text: `${p.batchTitle} · ₹${p.amount} · ${t(p.status)}` })) : [h("p", { text: t("No payments yet.") })]));
  },
  live: async user => {
    const all = await loadBatches(), titles = Object.fromEntries(all.map(([i, b]) => [i, b.title]));
    let ids = all.filter(([, b]) => !(b.price > 0)).map(([i]) => i);
    if (user) { const en = (await getDocs(query(collection(db, "enrollments"), where("uid", "==", user.uid)))).docs.map(d => d.data().batchId); ids = [...new Set([...ids, ...en])]; }
    const rows = (await Promise.all(ids.slice(0, 30).map(async i => (await getDocs(collection(db, "batches", i, "live")).catch(() => ({ docs: [] }))).docs.map(d => ({ ...d.data(), batch: titles[i] || "" }))))).flat()
      .filter(x => okUrl(x.url) && x.startsAt && Date.now() - Date.parse(x.startsAt) < 3 * 36e5).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    $("#lv").replaceChildren(...(rows.length ? rows.map(x => {
      const st = Date.parse(x.startsAt), box = h("div", { class: "player" });
      const kids = [h("p", { class: "tag", text: (Date.now() >= st ? t("Live now") : t("Upcoming")) + " · " + x.batch }), h("h3", { text: x.title }), h("p", { text: new Date(st).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) }), h("a", { class: "btn p", href: x.url, target: "_blank", rel: "noopener noreferrer", text: t("Join class") })];
      if (ytId(x.url)) { const b = h("button", { type: "button", text: t("Watch here") }); b.onclick = () => watch(box, x.url); kids.push(" ", b); }
      return h("div", { class: "box" }, ...kids, box);
    }) : [h("p", { text: t("No live classes scheduled. Check back soon.") })]));
    $("#lvnote").hidden = !!user;
  },
  test: async user => {
    const p = new URLSearchParams(location.search), b = p.get("b"), id = p.get("t");
    $("#back").href = "batches.html?id=" + encodeURIComponent(b || "");
    const snap = b && id ? await getDoc(doc(db, "batches", b, "tests", id)).catch(() => null) : null;
    if (!snap || !snap.exists()) return say(t("This test was not found or is locked."), true);
    const T = snap.data(), qs = T.questions || [], f = $("#tf");
    $("#tt").textContent = T.title; document.title = T.title + " | GYANVERGE";
    f.replaceChildren(...qs.map((q, i) => h("fieldset", {}, h("legend", { text: `${i + 1}. ${q.q}` }), ...q.o.map((o, j) => h("label", { class: "row" }, h("input", { type: "radio", name: "q" + i, value: j }), o)), h("p", { class: "ex", hidden: "" }))), h("button", { class: "btn p", text: t("Submit test") }));
    f.onsubmit = async e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(f)); let s = 0;
      qs.forEach((q, i) => { const ok = Number(d["q" + i]) === q.a, ex = f.querySelectorAll(".ex")[i]; if (ok) s++; ex.hidden = false; ex.className = "ex " + (ok ? "good" : "err"); ex.textContent = (ok ? "✓ " : "✗ " + t("Correct answer: ") + q.o[q.a] + ". ") + (q.e || ""); });
      f.querySelectorAll("input,button").forEach(x => x.disabled = true);
      say(t("You scored {s} out of {n}.", { s, n: qs.length }) + (user ? "" : " " + t("Log in to save your results.")));
      if (user) try { await addDoc(collection(db, "results"), { uid: user.uid, batchId: b, testId: id, testTitle: T.title, score: s, total: qs.length, createdAt: serverTimestamp() }); } catch (x) {}
      scrollTo(0, 0);
    };
  },
  doubts: async user => {
    if (!user) return location.replace("login.html?next=doubts.html");
    const list = async () => {
      const ds = (await getDocs(query(collection(db, "doubts"), where("uid", "==", user.uid)))).docs.map(d => d.data()).sort(byNew);
      $("#dl").replaceChildren(...(ds.length ? ds.map(x => h("div", { class: "box" }, h("p", { class: "tag", text: x.subject }), h("p", { text: x.text }), h("p", { text: x.status === "answered" ? t("Answer:") + " " + x.answer : t("Waiting for a teacher's answer.") }))) : [h("p", { text: t("No doubts yet.") })]));
    };
    $("#df").onsubmit = async e => {
      const d = form(e);
      try { await addDoc(collection(db, "doubts"), { uid: user.uid, email: user.email, subject: d.subject.trim(), text: d.text.trim(), status: "open", answer: "", createdAt: serverTimestamp() }); e.target.reset(); say(t("Doubt sent. A teacher will reply here.")); list(); }
      catch (x) { say(t("Could not send. Please try again."), true); }
    };
    await list();
  },
  admin: async user => {
    const ok = !!user && isAdmin; $("#adminBody").hidden = !ok; $("#denied").hidden = ok; if (!ok) return;
    const fill = (el, l) => el.replaceChildren(...l.map(([v, t]) => h("option", { value: v, text: t })));
    fill($("#bCat"), CATS.map(c => [c, c]));
    const refresh = async () => { const l = (await getDocs(collection(db, "batches"))).docs.map(d => [d.id, d.data().title]); fill($("#lB"), l); fill($("#tB"), l); fill($("#vB"), l); };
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
    const dq = async () => {
      const ds = (await getDocs(query(collection(db, "doubts"), where("status", "==", "open")))).docs;
      $("#dbts").replaceChildren(...(ds.length ? ds.map(d => {
        const x = d.data(), ta = h("textarea", { rows: "3", maxlength: "2000" }), b = h("button", { class: "btn p", text: "Send answer" });
        b.onclick = async () => { if (!ta.value.trim()) return; b.disabled = true; await updateDoc(d.ref, { answer: ta.value.trim(), status: "answered" }); dq(); };
        return h("div", { class: "box" }, h("p", { text: `${x.subject} · ${x.email}` }), h("p", { text: x.text }), ta, b);
      }) : [h("p", { text: "No open doubts." })]));
    };
    $("#fT").onsubmit = async e => {
      const d = form(e), qs = parseQs(d.qs);
      if (!qs.length || qs.length > 100 || !qs.every(validQ)) return say("Check the format: each question needs a Q: line, 2 to 6 options, and the correct option marked with *.", true);
      await addDoc(collection(db, "batches", d.batch, "tests"), { title: d.title.trim(), questions: qs, createdAt: serverTimestamp() });
      e.target.reset(); say(`Test saved with ${qs.length} questions.`);
    };
    $("#fV").onsubmit = async e => {
      const d = form(e), at = new Date(d.at);
      if (isNaN(at) || !okUrl(d.url.trim())) return say("Choose a valid date and time, and an https:// link.", true);
      await addDoc(collection(db, "batches", d.batch, "live"), { title: d.title.trim(), startsAt: at.toISOString(), url: d.url.trim(), createdAt: serverTimestamp() });
      e.target.reset(); say("Live class scheduled.");
    };
    await Promise.all([refresh(), pay(), dq()]);
  }
};

onAuthStateChanged(auth, async u => {
  const user = u && u.emailVerified ? u : null, a = $("#auth");
  a.textContent = user ? t("Sign out") : t("Log in");
  a.onclick = () => user ? signOut(auth).then(() => location.replace("index.html")) : location.assign("login.html");
  isAdmin = false;
  if (user) { try { isAdmin = (await getDoc(doc(db, "admins", user.uid))).exists(); } catch (e) {} }
  $("#adminLink").hidden = !isAdmin;
  try { await pages[document.body.dataset.page]?.(user); } catch (e) { console.warn(e.code || e.message); say("Something went wrong. Please refresh and try again.", true); }
});

document.getElementById("wa")?.addEventListener("submit", e => {
  e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
  const text = encodeURIComponent(`Hello GYANVERGE, I am ${d.name}.\nLearner: ${d.grade}\n${d.msg}`);
  if (e.submitter?.value === "mail") location.href = `mailto:gyanvergeofficial@gmail.com?subject=Parent%20enquiry&body=${text}`;
  else window.open(`https://wa.me/919142047849?text=${text}`, "_blank", "noopener");
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
let installEv; addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEv = e; $("#install").hidden = false; });
$("#install").onclick = () => { if (installEv) { installEv.prompt(); installEv = null; $("#install").hidden = true; } };
