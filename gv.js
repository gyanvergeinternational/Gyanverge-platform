import { initializeApp, getAuth, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, getFirestore, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, writeBatch, collection, query, where, orderBy, serverTimestamp, updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider, Timestamp, SDK } from "./sdk.js";
import { firebaseConfig } from "./firebase-config.js";
import { APP_CHECK_SITE_KEY } from "./appcheck-config.js";

if (window.top !== window.self) { document.documentElement.remove(); throw new Error("Framing blocked"); }
const app = initializeApp(firebaseConfig);
if (APP_CHECK_SITE_KEY) { const ac = await import(`https://www.gstatic.com/firebasejs/${SDK}/firebase-app-check.js`); ac.initializeAppCheck(app, { provider: new ac.ReCaptchaV3Provider(APP_CHECK_SITE_KEY), isTokenAutoRefreshEnabled: true }); }
const auth = getAuth(app), db = getFirestore(app);
const $ = s => document.querySelector(s);
const h = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) n === "text" ? e.textContent = v : e.setAttribute(n, v); e.append(...k); return e; };
const say = (t, bad) => { const m = $("#msg"); if (m) { m.textContent = t; m.className = "msg" + (bad ? " err" : ""); } };
const rupee = p => p > 0 ? "₹" + p : t("Free");
const CATS = ["Class 5–8", "Class 9–10", "Class 11–12", "JEE", "NEET", "Other"];
const okUrl = u => typeof u === "string" && /^https:\/\/[^\s"'<>]+$/.test(u);
const tagOf = b => (b.kind === "notes" ? t("Notes") : t("Batch")) + " · " + b.category;
const form = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
let isAdmin = false;
const DEFAULT_UPI = { upiId: "rishamkrsharma247580-1@oksbi", payee: "RISHAM KUMAR" };
const cool = (k, s) => { const n = Date.now(); if (n - (cool.m[k] || 0) < s * 1000) return false; cool.m[k] = n; return true; }; cool.m = {};
const NEXT = /^(dashboard|batches|index|admin|doubts|profile|live|test)\.html(\?[\w=&%.-]*)?$/;
const ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newId = () => "GV" + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => ID_CHARS[b % 32]).join("");
const ms = ts => ts && ts.toMillis ? ts.toMillis() : typeof ts === "number" ? ts : Date.parse(ts) || 0;
const fmt = m => new Date(m).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
let me = null, lastCreds = null;
const authMsg = c => String(c || "").includes("referer") ? t("Something went wrong. Please try again, or message us on WhatsApp.") : ({
  "auth/email-already-in-use": t("This email already has an account. Log in instead, or use Forgot password."),
  "auth/invalid-email": t("That email address does not look right."),
  "auth/weak-password": t("Please use a password with at least 8 characters."),
  "auth/network-request-failed": t("No internet connection. Check your network and try again."),
  "auth/too-many-requests": t("Too many tries. Please wait a few minutes and try again."),
  "auth/operation-not-allowed": t("Sign-up is not switched on yet. Please contact GYANVERGE."),
  "auth/user-disabled": t("This account has been disabled. Please contact GYANVERGE."),
  "auth/invalid-credential": t("Email, Student ID or password is wrong."),
  "auth/wrong-password": t("Email, Student ID or password is wrong."),
  "auth/user-not-found": t("Email, Student ID or password is wrong."),
  "auth/invalid-login-credentials": t("Email, Student ID or password is wrong.")
}[c] || t("Something went wrong. Please try again, or message us on WhatsApp."));
const sendVerify = async u => { try { await sendEmailVerification(u, { url: new URL("login.html?verified=1", location.href).href }); } catch (e) { await sendEmailVerification(u); } };
const resolveEmail = async v => { v = v.trim(); if (v.includes("@")) return v.toLowerCase(); const s = await getDoc(doc(db, "studentIds", v.toUpperCase().replace(/\s/g, ""))).catch(() => null); if (!s || !s.exists()) throw { code: "auth/invalid-credential" }; return s.data().email; };
const SITE_DEFAULTS = { legalName: "RISHAM KUMAR", address: "Motihari, Bihar, India - 845401", grievanceName: "RISHAM KUMAR", email: "gyanvergeofficial@gmail.com", phone: "+91 91420 47849", youtube: "https://www.youtube.com/@gyanverge", instagram: "https://www.instagram.com/gyanverge/", whatsapp: "https://whatsapp.com/channel/0029VbAU4PLBfxo4qpYs773I", telegram: "https://t.me/gyanverge", facebook: "", x: "", linkedin: "" };
const SOCIALS = [["youtube", "YouTube"], ["instagram", "Instagram"], ["whatsapp", "WhatsApp channel"], ["telegram", "Telegram"], ["facebook", "Facebook"], ["x", "X"], ["linkedin", "LinkedIn"]];
let SITE_CFG = { ...SITE_DEFAULTS };
const loadSite = async () => { try { const s = await getDoc(doc(db, "settings", "site")); if (s.exists()) SITE_CFG = { ...SITE_DEFAULTS, ...s.data() }; } catch (e) {} return SITE_CFG; };
const renderFooter = c => {
  const g = `Grievance Officer: ${c.grievanceName} · ${c.email} · ${c.phone}`;
  const b = $("#biz"); if (b) b.textContent = `${c.legalName} (trading as GYANVERGE) · ${c.address} · ${g}`;
  const cb = $("#cbiz"); if (cb) cb.textContent = `${c.legalName} (trading as GYANVERGE)\n${c.address}\n${g}`;
  const links = SOCIALS.filter(([k]) => okUrl(c[k])).map(([k, n]) => h("a", { href: c[k], target: "_blank", rel: "noopener noreferrer me", text: n }));
  ["#soc", "#csoc"].forEach(s => { const el = $(s); if (el) el.replaceChildren(...links.map(a => a.cloneNode(true))); });
};
const HI = {"Email or Student ID": "ईमेल या स्टूडेंट ID", "Show": "दिखाएँ", "Hide": "छिपाएँ", "Resend verification email": "वेरिफ़िकेशन ईमेल दोबारा भेजें", "Student name": "स्टूडेंट का नाम", "Email": "ईमेल", "Create a password (8+ characters)": "पासवर्ड बनाएँ (8+ अक्षर)", "Account created": "अकाउंट बन गया", "Go to log in": "लॉग इन पर जाएँ", "Complete your profile to start learning.": "सीखना शुरू करने के लिए अपनी प्रोफ़ाइल पूरी करें।", "Student ID": "स्टूडेंट ID", "Date of birth": "जन्म तिथि", "Gender (optional)": "लिंग (वैकल्पिक)", "Prefer not to say": "बताना नहीं चाहते", "Female": "महिला", "Male": "पुरुष", "Mobile number": "मोबाइल नंबर", "Other class (write here)": "अन्य कक्षा (यहाँ लिखें)", "State": "राज्य", "Country": "देश", "Parent / guardian": "अभिभावक", "Parent / guardian name": "अभिभावक का नाम", "Parent / guardian mobile": "अभिभावक का मोबाइल", "Under 18? Parent or guardian details are needed.": "18 से कम उम्र? अभिभावक की जानकारी ज़रूरी है।", "Change password": "पासवर्ड बदलें", "Current password": "मौजूदा पासवर्ड", "New password (8+ characters)": "नया पासवर्ड (8+ अक्षर)", "Repeat new password": "नया पासवर्ड दोबारा लिखें", "Update password": "पासवर्ड अपडेट करें", "Password changed.": "पासवर्ड बदल गया।", "Your current password is not correct.": "आपका मौजूदा पासवर्ड सही नहीं है।", "The two new passwords don't match.": "दोनों नए पासवर्ड मेल नहीं खाते।", "Terms": "नियम और शर्तें", "Refund policy": "रिफ़ंड नीति", "This email already has an account. Log in instead, or use Forgot password.": "इस ईमेल से अकाउंट पहले से है। लॉग इन करें या 'पासवर्ड भूल गए' दबाएँ।", "That email address does not look right.": "यह ईमेल सही नहीं लग रहा।", "Please use a password with at least 8 characters.": "कम से कम 8 अक्षर का पासवर्ड रखें।", "No internet connection. Check your network and try again.": "इंटरनेट नहीं है। नेटवर्क देखकर फिर कोशिश करें।", "Too many tries. Please wait a few minutes and try again.": "बहुत ज़्यादा कोशिशें हुईं। कुछ मिनट रुककर फिर कोशिश करें।", "Email, Student ID or password is wrong.": "ईमेल, स्टूडेंट ID या पासवर्ड गलत है।", "Something went wrong. Please try again, or message us on WhatsApp.": "कुछ गड़बड़ हुई। फिर कोशिश करें या WhatsApp पर संदेश भेजें।", "Please verify your email first. We sent the link again. Check Spam or Promotions too.": "पहले अपना ईमेल वेरिफ़ाई करें। हमने लिंक फिर भेजा है। Spam या Promotions भी देखें।", "Verification email sent again. Check Inbox, Spam and Promotions.": "वेरिफ़िकेशन ईमेल फिर भेजा गया। Inbox, Spam और Promotions देखें।", "Please wait a minute before asking again.": "दोबारा माँगने से पहले एक मिनट रुकें।", "Email verified. You can log in now.": "ईमेल वेरिफ़ाई हो गया। अब लॉग इन करें।", "Enter your email or Student ID first.": "पहले अपना ईमेल या स्टूडेंट ID लिखें।", "If an account exists, a password reset email has been sent. Check Spam too.": "अगर अकाउंट है तो पासवर्ड रीसेट ईमेल भेज दिया गया है। Spam भी देखें।", "We could not send the verification email right now. Tap Resend in a minute.": "अभी वेरिफ़िकेशन ईमेल नहीं भेज सके। एक मिनट बाद 'दोबारा भेजें' दबाएँ।", "We sent a verification link to {e}. Open it, then log in. Check Spam or Promotions too.": "हमने {e} पर वेरिफ़िकेशन लिंक भेजा है। उसे खोलें, फिर लॉग इन करें। Spam या Promotions भी देखें।", "Your payment is being checked. This takes 24 hours at most.": "आपके भुगतान की जाँच हो रही है। इसमें अधिकतम 24 घंटे लगते हैं।", "Submitted: {a}": "जमा किया: {a}", "Expected by: {a}": "अपेक्षित समय: {a}", "Time left": "बचा समय", "Time is up": "समय पूरा", "Payment submitted": "भुगतान जमा हुआ", "GYANVERGE is verifying it": "GYANVERGE जाँच कर रहा है", "Your batch opens automatically": "आपका बैच अपने आप खुल जाएगा", "Message us on WhatsApp": "WhatsApp पर संदेश भेजें", "Valid for {n} days after purchase": "खरीद के {n} दिन तक मान्य", "Lifetime access": "आजीवन एक्सेस", "Valid until {d}": "{d} तक मान्य", "Expired on {d}": "{d} को समाप्त", "Your access ended on {d}. Pay again to renew.": "आपका एक्सेस {d} को खत्म हुआ। नवीनीकरण के लिए फिर भुगतान करें।", "Buy now": "अभी खरीदें", "This one is free. Tap Buy now to open its lessons, tests and live classes.": "यह मुफ़्त है। इसके लेसन, टेस्ट और लाइव क्लास खोलने के लिए 'अभी खरीदें' दबाएँ।", "Could not enrol. Please try again.": "जुड़ नहीं सके। कृपया फिर कोशिश करें।", "This item was not found.": "यह आइटम नहीं मिला।", "Taught by {n}": "शिक्षक: {n}", "Tests": "टेस्ट", "No tests yet.": "अभी कोई टेस्ट नहीं।", "questions": "सवाल", "min": "मिनट", "Best score": "सर्वश्रेष्ठ स्कोर", "Profile": "प्रोफ़ाइल", "My profile": "मेरी प्रोफ़ाइल", "Learner name": "विद्यार्थी का नाम", "Save profile": "प्रोफ़ाइल सेव करें", "Account": "अकाउंट", "Send password reset email": "पासवर्ड रीसेट ईमेल भेजें", "Request account deletion": "अकाउंट हटाने का अनुरोध", "Profile saved.": "प्रोफ़ाइल सेव हो गई।", "Could not save. Please try again.": "सेव नहीं हो सका। कृपया फिर कोशिश करें।", "A password reset link has been sent to your email.": "आपके ईमेल पर पासवर्ड रीसेट लिंक भेज दिया गया है।", "Frequently asked questions": "अक्सर पूछे जाने वाले सवाल", "Live": "लाइव", "About": "हमारे बारे में", "Install app": "ऐप इंस्टॉल करें", "How it works": "यह कैसे काम करता है", "Pick a batch": "बैच चुनें", "Browse free and paid batches for your class or exam.": "अपनी कक्षा या परीक्षा के लिए मुफ़्त और पेड बैच देखें।", "Learn and practise": "सीखें और अभ्यास करें", "Watch lessons, read notes and take tests.": "लेसन देखें, नोट्स पढ़ें और टेस्ट दें।", "Ask doubts": "डाउट पूछें", "Get answers from a teacher inside your account.": "अपने अकाउंट में ही शिक्षक से जवाब पाएँ।", "Live classes": "लाइव क्लास", "Live now": "अभी लाइव", "Upcoming": "आने वाली", "Join class": "क्लास में जुड़ें", "Watch here": "यहीं देखें", "No live classes scheduled. Check back soon.": "अभी कोई लाइव क्लास तय नहीं है। जल्द देखें।", "Log in to see live classes of your paid batches.": "अपने पेड बैच की लाइव क्लास देखने के लिए लॉग इन करें।", "Contact GYANVERGE": "GYANVERGE से संपर्क करें", "Send a parent enquiry": "अभिभावक पूछताछ भेजें", "Parent / guardian name": "अभिभावक का नाम", "What do you need help with?": "आपको किस चीज़ में मदद चाहिए?", "Send on WhatsApp": "WhatsApp पर भेजें", "Send by email": "ईमेल से भेजें", "Learner class": "विद्यार्थी की कक्षा", "This website stores nothing. Your app opens with the message ready for you to send.": "यह वेबसाइट कुछ भी सेव नहीं करती। आपका ऐप संदेश तैयार करके खुलेगा, आप बस भेज दें।", "Batches": "बैच", "Notes": "नोट्स", "Batch": "बैच", "Doubts": "डाउट्स", "My learning": "मेरी पढ़ाई", "Log in": "लॉग इन", "Sign out": "साइन आउट", "Learn with a plan.": "योजना के साथ पढ़ें।", "Score with confidence.": "आत्मविश्वास के साथ अंक पाएँ।", "Batches, notes and practice for Classes 5–12 and competitive exams. Start with free lessons and upgrade when you are ready.": "कक्षा 5–12 और प्रतियोगी परीक्षाओं के लिए बैच, नोट्स और अभ्यास। मुफ़्त लेसन से शुरू करें, तैयार होने पर आगे बढ़ें।", "Explore all batches": "सभी बैच देखें", "Featured": "चुने हुए बैच", "Batches and notes": "बैच और नोट्स", "All": "सभी", "Nothing here yet.": "अभी यहाँ कुछ नहीं है।", "New batches are being prepared. Check back soon.": "नए बैच तैयार हो रहे हैं। जल्द ही देखें।", "Log in to buy": "खरीदने के लिए लॉग इन करें", "Free": "मुफ़्त", "Lessons": "लेसन", "Your notes": "आपके नोट्स", "Lessons will be added soon.": "लेसन जल्द जोड़े जाएँगे।", "Your payment is waiting for verification. Access opens as soon as GYANVERGE approves it.": "आपका भुगतान जाँच के लिए लंबित है। GYANVERGE की मंज़ूरी मिलते ही एक्सेस खुल जाएगा।", "Pay with UPI app": "UPI ऐप से भुगतान करें", "1. Pay exactly {p} to UPI ID {u}.": "1. UPI ID {u} पर ठीक {p} का भुगतान करें।", "2. Enter the transaction ID below. 3. Access opens after GYANVERGE verifies the payment.": "2. नीचे ट्रांज़ैक्शन ID डालें। 3. भुगतान की जाँच के बाद एक्सेस खुल जाएगा।", "UPI transaction ID (UTR) from your payment app": "पेमेंट ऐप में दिखने वाली UPI ट्रांज़ैक्शन ID (UTR)", "I have paid, submit for verification": "मैंने भुगतान कर दिया, जाँच के लिए भेजें", "Create account": "खाता बनाएँ", "Parent / guardian email": "अभिभावक का ईमेल", "Password": "पासवर्ड", "Forgot password?": "पासवर्ड भूल गए?", "Learner first name": "विद्यार्थी का नाम", "Class": "कक्षा", "Choose": "चुनें", "Password (8+ characters)": "पासवर्ड (8+ अक्षर)", "I am the learner's parent or legal guardian.": "मैं विद्यार्थी का अभिभावक हूँ।", "My batches and notes": "मेरे बैच और नोट्स", "My results": "मेरे नतीजे", "My payments": "मेरे भुगतान", "No paid batches or notes yet. Explore the catalogue.": "अभी कोई खरीदा हुआ बैच या नोट्स नहीं है। कैटलॉग देखें।", "No payments yet.": "अभी कोई भुगतान नहीं।", "No test results yet.": "अभी कोई टेस्ट नतीजा नहीं।", "pending": "जाँच जारी", "approved": "मंज़ूर", "rejected": "अस्वीकृत", "Privacy": "गोपनीयता", "Contact": "संपर्क", "Ask a doubt": "डाउट पूछें", "Subject": "विषय", "Your question": "आपका सवाल", "Send doubt": "डाउट भेजें", "Your doubts": "आपके डाउट्स", "No doubts yet.": "अभी कोई डाउट नहीं।", "Doubt sent. A teacher will reply here.": "डाउट भेज दिया गया। शिक्षक का जवाब यहीं मिलेगा।", "Could not send. Please try again.": "भेजा नहीं जा सका। कृपया फिर कोशिश करें।", "Waiting for a teacher's answer.": "शिक्षक के उत्तर की प्रतीक्षा है।", "Answer:": "उत्तर:", "Submit test": "टेस्ट जमा करें", "You scored {s} out of {n}.": "आपने {n} में से {s} अंक पाए।", "Log in to save your results.": "नतीजे सेव करने के लिए लॉग इन करें।", "Correct answer: ": "सही उत्तर: ", "This test was not found or is locked.": "यह टेस्ट नहीं मिला या लॉक है।", "Back to the batch": "बैच पर वापस जाएँ"};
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

const card = (id, b, note) => h("a", { class: "card", href: "batches.html?id=" + encodeURIComponent(id) }, ...(okUrl(b.image) ? [h("img", { class: "cover", src: b.image, alt: "", loading: "lazy" })] : []), h("div", { class: "tag", text: tagOf(b) }), h("h3", { text: b.title }), h("p", { text: (b.description || "").slice(0, 110) }), h("div", { class: "price", text: rupee(b.price) }), ...(note ? [h("p", { class: "tag", text: note })] : []));
const showCards = (el, list, empty) => el.replaceChildren(...(list.length ? list.map(([i, b]) => card(i, b)) : [h("p", { text: empty })]));
const loadBatches = async () => (await getDocs(query(collection(db, "batches"), where("published", "==", true)))).docs.map(d => [d.id, d.data()]);

const validity = b => b.price > 0 && b.validityDays > 0 ? t("Valid for {n} days after purchase", { n: b.validityDays }) : t("Lifetime access");

async function detail(id, user) {
  if (!user) return location.replace("login.html?next=" + encodeURIComponent("batches.html?id=" + id));
  $("#browse").hidden = true; $("#list").hidden = true;
  const box = $("#detail"); box.hidden = false;
  const snap = await getDoc(doc(db, "batches", id)).catch(() => null);
  if (!snap || !snap.exists() || (!snap.data().published && !isAdmin)) return box.replaceChildren(h("p", { text: t("This item was not found.") }));
  const b = snap.data(); document.title = b.title + " | GYANVERGE";
  const area = h("div");
  box.replaceChildren(...(okUrl(b.image) ? [h("img", { class: "cover", src: b.image, alt: b.title })] : []), h("div", { class: "tag", text: tagOf(b) }), h("h1", { text: b.title }), ...(b.teacher ? [h("p", { class: "tag", text: t("Taught by {n}", { n: b.teacher }) })] : []), h("p", { text: b.description || "" }), h("div", { class: "price", text: rupee(b.price) }), h("p", { class: "tag", text: validity(b) }), area);
  const en = isAdmin ? null : await getDoc(doc(db, "enrollments", user.uid + "_" + id)).catch(() => null);
  const has = !!(en && en.exists()), exp = has ? ms(en.data().expiresAt) : 0, active = isAdmin || (has && (!exp || exp > Date.now()));
  if (active) return content(id, b, area, user, exp ? h("p", { class: "tag", text: t("Valid until {d}", { d: fmt(exp) }) }) : null);
  const expired = has && exp ? [h("p", { class: "err", text: t("Your access ended on {d}. Pay again to renew.", { d: fmt(exp) }) })] : [];
  if (!(b.price > 0)) {
    const btn = h("button", { class: "btn p", text: t("Buy now") });
    btn.onclick = async () => {
      btn.disabled = true;
      try { await setDoc(doc(db, "enrollments", user.uid + "_" + id), { uid: user.uid, batchId: id, createdAt: serverTimestamp() }); detail(id, user); }
      catch (x) { say(t("Could not enrol. Please try again."), true); btn.disabled = false; }
    };
    return area.replaceChildren(h("p", { text: t("This one is free. Tap Buy now to open its lessons, tests and live classes.") }), btn);
  }
  const mine = await getDocs(query(collection(db, "payments"), where("uid", "==", user.uid))).then(s => s.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => p.batchId === id)).catch(() => []);
  const pend = mine.find(p => p.status === "pending");
  if (pend) return waitBox(area, pend, id, user);
  let s = {}; try { s = (await getDoc(doc(db, "settings", "payment"))).data() || {}; } catch (e) {}
  const upiId = s.upiId || DEFAULT_UPI.upiId, payee = s.payee || DEFAULT_UPI.payee;
  const link = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payee)}&am=${b.price}&cu=INR&tn=${encodeURIComponent("GYANVERGE " + b.title).slice(0, 40)}`;
  const qr = h("img", { class: "qr", src: "upi-qr.png", alt: "UPI QR code" }); qr.onerror = () => qr.remove();
  const f = h("form", {}, h("label", { text: t("UPI transaction ID (UTR) from your payment app") }, h("input", { name: "utr", required: "", pattern: "[A-Za-z0-9]{8,30}", maxlength: "30", autocomplete: "off" })), h("button", { class: "btn p", text: t("I have paid, submit for verification") }));
  f.onsubmit = async e => {
    const d = form(e), btn = f.querySelector("button"); btn.disabled = true;
    const pid = user.uid + "_" + id, old = mine.find(p => p.id === pid);
    try {
      if (old && (old.status === "rejected" || old.status === "approved")) await updateDoc(doc(db, "payments", pid), { utr: d.utr.trim(), status: "pending", createdAt: serverTimestamp(), amount: b.price });
      else await setDoc(doc(db, "payments", pid), { uid: user.uid, email: user.email, batchId: id, batchTitle: b.title, amount: b.price, utr: d.utr.trim(), status: "pending", createdAt: serverTimestamp() });
      detail(id, user);
    }
    catch (x) { say("Could not submit. Check the transaction ID and try again.", true); btn.disabled = false; }
  };
  area.replaceChildren(h("div", { class: "box" }, ...expired, ...(mine.some(p => p.status === "rejected") ? [h("p", { class: "err", text: "Your last payment could not be verified. Check the transaction ID or contact us on WhatsApp." })] : []), h("p", { text: t("1. Pay exactly {p} to UPI ID {u}.", { p: rupee(b.price), u: upiId }) }), h("a", { class: "btn p", href: link, text: t("Pay with UPI app") }), qr, h("p", { text: t("2. Enter the transaction ID below. 3. Access opens after GYANVERGE verifies the payment.") }), f));
}

function waitBox(area, p, id, user) {
  const sub = ms(p.createdAt) || Date.now(), due = sub + 864e5, left = h("strong");
  const late = h("p", { hidden: "" }, h("a", { class: "btn", href: "https://wa.me/919142047849?text=" + encodeURIComponent(`Hello GYANVERGE, my payment for ${p.batchTitle} (transaction ID ${p.utr}) is still pending.`), target: "_blank", rel: "noopener noreferrer", text: t("Message us on WhatsApp") }));
  const iv = setInterval(() => tick(), 1000), poll = setInterval(async () => {
    const s = await getDoc(doc(db, "enrollments", user.uid + "_" + id)).catch(() => null);
    if (s && s.exists() && area.isConnected) { clearInterval(iv); clearInterval(poll); detail(id, user); }
  }, 30000);
  const tick = () => {
    const r = due - Date.now(), s = Math.max(0, Math.floor(r / 1000));
    left.textContent = r > 0 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : t("Time is up");
    late.hidden = r > 0; if (!area.isConnected) { clearInterval(iv); clearInterval(poll); }
  };
  tick();
  area.replaceChildren(h("div", { class: "box" }, h("h3", { text: t("Your payment is being checked. This takes 24 hours at most.") }), h("ol", { class: "steps" }, h("li", { text: "✓ " + t("Payment submitted") }), h("li", { text: "⏳ " + t("GYANVERGE is verifying it") }), h("li", { text: "○ " + t("Your batch opens automatically") })), h("p", { text: t("Submitted: {a}", { a: fmt(sub) }) }), h("p", { text: t("Expected by: {a}", { a: fmt(due) }) }), h("p", {}, t("Time left") + ": ", left), late));
}

async function content(id, b, area, user, note) {
  const [ls, ts, rs] = await Promise.all([
    getDocs(query(collection(db, "batches", id, "lessons"), orderBy("order"))).then(s => s.docs.map(d => d.data()).filter(l => okUrl(l.url))).catch(() => []),
    getDocs(collection(db, "batches", id, "tests")).then(s => s.docs.map(d => [d.id, d.data()])).catch(() => []),
    getDocs(query(collection(db, "results"), where("uid", "==", user.uid))).then(s => s.docs.map(d => d.data()).filter(x => x.batchId === id)).catch(() => [])]);
  const player = h("div", { class: "player" });
  const kids = [...(note ? [note] : []), h("h2", { text: b.kind === "notes" ? t("Your notes") : t("Lessons") }), player, ...(ls.length ? ls.map(l => {
    const a = h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: ({ video: "▶ ", pdf: "📄 " }[l.type] || "🔗 ") + l.title });
    a.onclick = ev => { if (l.type === "video" && watch(player, l.url)) ev.preventDefault(); };
    return h("p", {}, a);
  }) : [h("p", { text: t("Lessons will be added soon.") })])];
  if (b.kind !== "notes" || ts.length) kids.push(h("h2", { text: t("Tests") }), ...(ts.length ? ts.map(([tid, x]) => {
    const n = (x.questions || []).length, best = Math.max(-1, ...rs.filter(r => r.testId === tid).map(r => r.score));
    return h("p", {}, h("a", { href: `test.html?b=${encodeURIComponent(id)}&t=${encodeURIComponent(tid)}`, text: "📝 " + x.title }), ` · ${n} ${t("questions")}` + (x.minutes ? ` · ${x.minutes} ${t("min")}` : "") + (best >= 0 ? ` · ${t("Best score")}: ${best}/${n}` : ""));
  }) : [h("p", { text: t("No tests yet.") })]));
  area.replaceChildren(...kids);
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
    const q = new URLSearchParams(location.search), next = q.get("next") || "";
    if (user) return location.replace(NEXT.test(next) ? next : "dashboard.html");
    if (q.get("verified")) say(t("Email verified. You can log in now."));
    document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { $("#done").hidden = true; ["si", "rg"].forEach(i => $("#" + i).hidden = i !== b.dataset.tab); say(""); });
    document.querySelectorAll("[data-eye]").forEach(b => b.onclick = () => { const i = $("#" + b.dataset.eye), s = i.type === "password"; i.type = s ? "text" : "password"; b.textContent = s ? t("Hide") : t("Show"); });
    const busy = (b, on) => { if (b) b.disabled = on; };
    const resend = async () => {
      if (!lastCreds) return say(t("Please log in once, then tap Resend."), true);
      if (!cool("rv", 60)) return say(t("Please wait a minute before asking again."), true);
      try {
        const c = await signInWithEmailAndPassword(auth, lastCreds.email, lastCreds.password);
        if (c.user.emailVerified) return;
        await sendVerify(c.user); await signOut(auth); say(t("Verification email sent again. Check Inbox, Spam and Promotions."));
      } catch (x) { say(authMsg(x.code), true); }
    };
    $("#rv").onclick = resend; $("#rv2").onclick = resend;
    $("#goLogin").onclick = () => { $("#done").hidden = true; $("#si").hidden = false; };
    $("#si").onsubmit = async e => {
      const d = form(e), btn = e.submitter; busy(btn, true); say("");
      try {
        const email = await resolveEmail(d.login), c = await signInWithEmailAndPassword(auth, email, d.password);
        if (!c.user.emailVerified) {
          lastCreds = { email, password: d.password };
          await sendVerify(c.user).catch(() => {}); await signOut(auth);
          $("#rv").hidden = false; say(t("Please verify your email first. We sent the link again. Check Spam or Promotions too."), true);
        }
      } catch (x) { say(authMsg(x.code), true); }
      busy(btn, false);
    };
    $("#rg").onsubmit = async e => {
      const d = form(e), btn = e.submitter, email = d.email.trim().toLowerCase(), name = d.name.trim().replace(/\s+/g, " ");
      if (d.password.length < 8) return say(authMsg("auth/weak-password"), true);
      busy(btn, true); say(""); let user;
      try { user = (await createUserWithEmailAndPassword(auth, email, d.password)).user; }
      catch (x) { busy(btn, false); return say(authMsg(x.code), true); }
      let sid = "";
      try {
        for (let i = 0; i < 4 && !sid; i++) { const c = newId(); try { await setDoc(doc(db, "studentIds", c), { uid: user.uid, email: user.email }); sid = c; } catch (x) {} }
        if (sid) {
          await updateProfile(user, { displayName: sid }).catch(() => {});
          await setDoc(doc(db, "students", user.uid), { studentName: name, studentId: sid, email: user.email, role: "student", consentAt: serverTimestamp(), createdAt: serverTimestamp() });
        }
      } catch (x) { console.warn(x.code || x.message); }
      let mailed = true; try { await sendVerify(user); } catch (x) { mailed = false; }
      lastCreds = { email, password: d.password };
      await signOut(auth).catch(() => {});
      e.target.reset(); $("#rg").hidden = true; $("#si").hidden = true; $("#done").hidden = false; $("#rv").hidden = true;
      $("#doneId").textContent = sid; $("#doneIdRow").hidden = !sid;
      $("#doneMail").textContent = mailed ? t("We sent a verification link to {e}. Open it, then log in. Check Spam or Promotions too.", { e: email }) : t("We could not send the verification email right now. Tap Resend in a minute.");
      busy(btn, false);
    };
    $("#rs").onclick = async () => {
      const v = $("#siEmail").value.trim(); if (!v) return say(t("Enter your email or Student ID first."), true);
      if (!cool("rs", 30)) return say("Please wait a few seconds and try again.", true);
      try { await sendPasswordResetEmail(auth, await resolveEmail(v)); } catch (x) { if (x.code === "auth/network-request-failed" || x.code === "auth/too-many-requests") return say(authMsg(x.code), true); }
      say(t("If an account exists, a password reset email has been sent. Check Spam too."));
    };
  },
  dashboard: async user => {
    if (!user) return location.replace("login.html?next=dashboard.html");
    $("#hi").textContent = [me && me.studentName, me && me.studentId, user.email].filter(Boolean).join(" · ");
    const ens = (await getDocs(query(collection(db, "enrollments"), where("uid", "==", user.uid)))).docs.map(d => d.data());
    const bs = (await Promise.all(ens.map(async en => [en.batchId, (await getDoc(doc(db, "batches", en.batchId)).catch(() => null))?.data(), en]))).filter(x => x[1]);
    const note = en => { const e = ms(en.expiresAt); return !e ? "" : e > Date.now() ? t("Valid until {d}", { d: fmt(e) }) : t("Expired on {d}", { d: fmt(e) }); };
    $("#mine").replaceChildren(...(bs.length ? bs.map(([i, b, en]) => card(i, b, note(en))) : [h("p", { text: t("No paid batches or notes yet. Explore the catalogue.") })]));
    const rs = (await getDocs(query(collection(db, "results"), where("uid", "==", user.uid)))).docs.map(d => d.data()).sort(byNew);
    $("#res").replaceChildren(...(rs.length ? rs.map(x => h("p", { text: `${x.testTitle} · ${x.score}/${x.total}` })) : [h("p", { text: t("No test results yet.") })]));
    const ps = (await getDocs(query(collection(db, "payments"), where("uid", "==", user.uid)))).docs.map(d => d.data());
    $("#pays").replaceChildren(...(ps.length ? ps.map(p => h("p", { text: `${p.batchTitle} · ₹${p.amount} · ${t(p.status)}` })) : [h("p", { text: t("No payments yet.") })]));
  },
  live: async user => {
    if (!user) return location.replace("login.html?next=live.html");
    const all = await loadBatches(), titles = Object.fromEntries(all.map(([i, b]) => [i, b.title]));
    const en = (await getDocs(query(collection(db, "enrollments"), where("uid", "==", user.uid)))).docs.map(d => d.data().batchId);
    const ids = [...new Set([...(isAdmin ? all.map(([i]) => i) : []), ...en])];
    const rows = (await Promise.all(ids.slice(0, 30).map(async i => (await getDocs(collection(db, "batches", i, "live")).catch(() => ({ docs: [] }))).docs.map(d => ({ ...d.data(), batch: titles[i] || "" }))))).flat()
      .filter(x => okUrl(x.url) && x.startsAt && Date.now() - Date.parse(x.startsAt) < 3 * 36e5).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    $("#lv").replaceChildren(...(rows.length ? rows.map(x => {
      const st = Date.parse(x.startsAt), box = h("div", { class: "player" });
      const kids = [h("p", { class: "tag", text: (Date.now() >= st ? t("Live now") : t("Upcoming")) + " · " + x.batch }), h("h3", { text: x.title }), h("p", { text: new Date(st).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) }), h("a", { class: "btn p", href: x.url, target: "_blank", rel: "noopener noreferrer", text: t("Join class") })];
      if (ytId(x.url)) { const b = h("button", { type: "button", text: t("Watch here") }); b.onclick = () => watch(box, x.url); kids.push(" ", b); }
      return h("div", { class: "box" }, ...kids, box);
    }) : [h("p", { text: t("No live classes scheduled. Check back soon.") })]));
  },
  profile: async user => {
    if (!user) return location.replace("login.html?next=profile.html");
    const setup = new URLSearchParams(location.search).get("setup"), f = $("#pf"), E = f.elements, ref = doc(db, "students", user.uid);
    $("#setupNote").hidden = !setup; $("#pEmail").value = user.email;
    let cur = me && !me.none ? me : null;
    $("#pId").value = cur?.studentId || "—";
    const age = () => { const v = E.dob.value; if (!v) return null; const b = new Date(v), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
    const sync = () => {
      $("#otherRow").hidden = E.grade.value !== "Other"; E.gradeOther.required = E.grade.value === "Other";
      const minor = age() !== null && age() < 18; $("#minorNote").hidden = !minor;
      ["parentName", "parentEmail", "parentMobile"].forEach(n => E[n].required = minor);
      $("#consentRow").hidden = !!cur; E.consent.required = !cur;
    };
    const c0 = cur || {};
    E.name.value = c0.studentName || (user.displayName && !/^GV/.test(user.displayName) ? user.displayName : ""); E.dob.value = c0.dob || ""; E.gender.value = c0.gender || ""; E.mobile.value = c0.mobile || ""; E.grade.value = c0.gradeLevel || ""; E.gradeOther.value = c0.gradeOther || ""; E.state.value = c0.state || ""; E.country.value = c0.country || "India"; E.parentName.value = c0.parentName || ""; E.parentEmail.value = c0.parentEmail || ""; E.parentMobile.value = c0.parentMobile || "";
    E.dob.max = new Date().toISOString().slice(0, 10); E.dob.min = "1950-01-01";
    ["grade", "dob"].forEach(n => E[n].onchange = sync); sync();
    f.onsubmit = async e => {
      const d = form(e), btn = e.submitter; btn.disabled = true;
      const data = { studentName: d.name.trim(), dob: d.dob, gender: d.gender || "", mobile: d.mobile.trim(), gradeLevel: d.grade, gradeOther: d.grade === "Other" ? d.gradeOther.trim() : "", state: d.state.trim(), country: d.country.trim(), parentName: d.parentName.trim(), parentEmail: d.parentEmail.trim().toLowerCase(), parentMobile: d.parentMobile.trim() };
      data.profileComplete = !!(data.studentName && data.dob && data.mobile && data.gradeLevel && (data.gradeLevel !== "Other" || data.gradeOther) && (age() >= 18 || (data.parentName && data.parentEmail && data.parentMobile)));
      try {
        if (cur) await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
        else {
          let sid = ""; for (let i = 0; i < 4 && !sid; i++) { const c = newId(); try { await setDoc(doc(db, "studentIds", c), { uid: user.uid, email: user.email }); sid = c; } catch (x) {} }
          if (!sid) throw new Error("id");
          await updateProfile(user, { displayName: sid }).catch(() => {});
          await setDoc(ref, { ...data, studentId: sid, email: user.email, role: "student", consentAt: serverTimestamp(), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
          $("#pId").value = sid; cur = { studentId: sid };
        }
        me = { ...(cur || {}), ...data }; cur = cur || me; say(t("Profile saved.")); sync();
        const n = new URLSearchParams(location.search).get("next");
        if (setup && data.profileComplete) location.replace(NEXT.test(n || "") ? n : "dashboard.html");
      } catch (x) { console.warn(x.code || x.message); say(t("Could not save. Please try again."), true); }
      btn.disabled = false;
    };
    $("#pwf").onsubmit = async e => {
      const d = form(e);
      if (d.newPw !== d.newPw2) return say(t("The two new passwords don't match."), true);
      if (d.newPw.length < 8) return say(authMsg("auth/weak-password"), true);
      try { await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, d.oldPw)); await updatePassword(user, d.newPw); e.target.reset(); say(t("Password changed.")); }
      catch (x) { say(x.code === "auth/invalid-credential" || x.code === "auth/wrong-password" ? t("Your current password is not correct.") : authMsg(x.code), true); }
    };
    $("#pPw").onclick = async () => { try { await sendPasswordResetEmail(auth, user.email); } catch (x) {} say(t("A password reset link has been sent to your email.")); };
    $("#pDel").href = "mailto:gyanvergeofficial@gmail.com?subject=" + encodeURIComponent("Account deletion request") + "&body=" + encodeURIComponent("Please delete my GYANVERGE account: " + user.email + (cur?.studentId ? " (Student ID " + cur.studentId + ")" : "") + ".");
  },
  test: async user => {
    const p = new URLSearchParams(location.search), b = p.get("b"), id = p.get("t");
    if (!user) return location.replace("login.html?next=" + encodeURIComponent("batches.html?id=" + (b || "")));
    $("#back").href = "batches.html?id=" + encodeURIComponent(b || "");
    const snap = b && id ? await getDoc(doc(db, "batches", b, "tests", id)).catch(() => null) : null;
    if (!snap || !snap.exists()) return say(t("This test was not found or is locked."), true);
    const T = snap.data(), qs = T.questions || [], f = $("#tf");
    $("#tt").textContent = T.title; document.title = T.title + " | GYANVERGE";
    f.replaceChildren(...qs.map((q, i) => h("fieldset", {}, h("legend", { text: `${i + 1}. ${q.q}` }), ...q.o.map((o, j) => h("label", { class: "row" }, h("input", { type: "radio", name: "q" + i, value: j }), o)), h("p", { class: "ex", hidden: "" }))), h("button", { class: "btn p", text: t("Submit test") }));
    let tick;
    f.onsubmit = async e => {
      e.preventDefault(); clearInterval(tick); const d = Object.fromEntries(new FormData(f)); let s = 0;
      qs.forEach((q, i) => { const ok = Number(d["q" + i]) === q.a, ex = f.querySelectorAll(".ex")[i]; if (ok) s++; ex.hidden = false; ex.className = "ex " + (ok ? "good" : "err"); ex.textContent = (ok ? "✓ " : "✗ " + t("Correct answer: ") + q.o[q.a] + ". ") + (q.e || ""); });
      f.querySelectorAll("input,button").forEach(x => x.disabled = true);
      say(t("You scored {s} out of {n}.", { s, n: qs.length }));
      try { await addDoc(collection(db, "results"), { uid: user.uid, batchId: b, testId: id, testTitle: T.title, score: s, total: qs.length, createdAt: serverTimestamp() }); } catch (x) {}
      scrollTo(0, 0);
    };
    if (T.minutes > 0) {
      let left = Math.round(T.minutes * 60); const tm = $("#timer"), show = () => { tm.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; };
      show(); tick = setInterval(() => { left--; show(); if (left <= 0) { clearInterval(tick); f.requestSubmit(); } }, 1000);
    }
  },
  doubts: async user => {
    if (!user) return location.replace("login.html?next=doubts.html");
    const list = async () => {
      const ds = (await getDocs(query(collection(db, "doubts"), where("uid", "==", user.uid)))).docs.map(d => d.data()).sort(byNew);
      $("#dl").replaceChildren(...(ds.length ? ds.map(x => h("div", { class: "box" }, h("p", { class: "tag", text: x.subject }), h("p", { text: x.text }), h("p", { text: x.status === "answered" ? t("Answer:") + " " + x.answer : t("Waiting for a teacher's answer.") }))) : [h("p", { text: t("No doubts yet.") })]));
    };
    $("#df").onsubmit = async e => {
      const d = form(e); if (!cool("df", 20)) return say("Please wait a few seconds and try again.", true);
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
      const ds = (await getDocs(query(collection(db, "payments"), where("status", "==", "pending")))).docs.sort((a, b) => ms(a.data().createdAt) - ms(b.data().createdAt));
      $("#pending").replaceChildren(...(ds.length ? ds.map(d => {
        const p = d.data(), row = h("div", { class: "box" }, h("p", { text: `${p.email} · ${p.batchTitle} · ₹${p.amount} · UTR ${p.utr} · waiting ${Math.floor((Date.now() - ms(p.createdAt)) / 36e5)}h` }));
        if (Date.now() - ms(p.createdAt) > 20 * 36e5) row.prepend(h("p", { class: "err", text: "⏰ Waiting more than 20 hours. Please verify soon." }));
        getDocs(query(collection(db, "payments"), where("utr", "==", p.utr))).then(s => { if (s.docs.length > 1) row.prepend(h("p", { class: "err", text: `⚠ This transaction ID was submitted ${s.docs.length} times. Check your bank app carefully.` })); }).catch(() => {});
        [["Approve", "approved", "btn p"], ["Reject", "rejected", "btn"]].forEach(([t, st, c]) => {
          const b = h("button", { class: c, text: t });
          b.onclick = async () => { b.disabled = true; const wb = writeBatch(db); wb.update(d.ref, { status: st }); if (st === "approved") { const vd = ((await getDoc(doc(db, "batches", p.batchId)).catch(() => null))?.data()?.validityDays) || 0; wb.set(doc(db, "enrollments", p.uid + "_" + p.batchId), { uid: p.uid, batchId: p.batchId, createdAt: serverTimestamp(), expiresAt: vd > 0 ? Timestamp.fromMillis(Date.now() + vd * 864e5) : null }); } await wb.commit(); pay(); };
          row.append(b, " ");
        });
        return row;
      }) : [h("p", { text: "No payments waiting." })]));
    };
    const s = (await getDoc(doc(db, "settings", "payment"))).data() || {}; $("#sUpi").value = s.upiId || ""; $("#sName").value = s.payee || "";
    $("#fSet").onsubmit = async e => { const d = form(e); if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(d.upi.trim())) return say("Enter a valid UPI ID like name@bank.", true); await setDoc(doc(db, "settings", "payment"), { upiId: d.upi.trim(), payee: d.payee.trim().slice(0, 40) }); say("Payment settings saved."); };
    $("#fB").onsubmit = async e => { const d = form(e), price = Number(d.price); if (!(price >= 0)) return say("Enter a valid price.", true); await addDoc(collection(db, "batches"), { ...bd(d), createdAt: serverTimestamp() }); e.target.reset(); say("Saved. It now appears in the catalogue."); refresh(); mg(); };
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
      await addDoc(collection(db, "batches", d.batch, "tests"), { title: d.title.trim(), questions: qs, minutes: Math.max(0, Math.min(300, Math.round(Number(d.minutes)) || 0)), createdAt: serverTimestamp() });
      e.target.reset(); say(`Test saved with ${qs.length} questions.`);
    };
    $("#fV").onsubmit = async e => {
      const d = form(e), at = new Date(d.at);
      if (isNaN(at) || !okUrl(d.url.trim())) return say("Choose a valid date and time, and an https:// link.", true);
      await addDoc(collection(db, "batches", d.batch, "live"), { title: d.title.trim(), startsAt: at.toISOString(), url: d.url.trim(), createdAt: serverTimestamp() });
      e.target.reset(); say("Live class scheduled.");
    };
    const bd = d => ({ title: d.title.trim(), kind: d.kind, category: d.category, price: Number(d.price), validityDays: Number(d.price) > 0 ? Math.max(0, Math.min(3650, Math.round(Number(d.validityDays)) || 0)) : 0, description: d.description.trim(), teacher: (d.teacher || "").trim().slice(0, 60), image: okUrl((d.image || "").trim()) ? d.image.trim() : "", published: !!d.published });
    const edit = async (snap, panel) => {
      const x = snap.data(), id = snap.id;
      panel.innerHTML = `<form><label>Title<input name="title" required maxlength="80"></label><label>Type<select name="kind"><option value="batch">Batch</option><option value="notes">Notes</option></select></label><label>Category<select name="category"></select></label><label>Price in ₹ (0 = free)<input name="price" type="number" min="0" required></label><label>Validity in days after purchase (0 = lifetime, paid only)<input name="validityDays" type="number" min="0" max="3650"></label><label>Teacher (optional)<input name="teacher" maxlength="60"></label><label>Cover image link (optional, https://)<input name="image" type="url"></label><label>Description<textarea name="description" rows="3" maxlength="400"></textarea></label><label class="row"><input type="checkbox" name="published"> Show in catalogue</label><button class="btn p">Save changes</button></form><h4>Contents</h4><div class="items"></div><p><button type="button" class="del">Delete this batch</button></p>`;
      const f = panel.querySelector("form"), E = f.elements;
      fill(E.category, CATS.map(c => [c, c]));
      E.title.value = x.title; E.kind.value = x.kind; E.category.value = x.category; E.price.value = x.price; E.teacher.value = x.teacher || ""; E.validityDays.value = x.validityDays || 0; E.image.value = x.image || ""; E.description.value = x.description || ""; E.published.checked = !!x.published;
      f.onsubmit = async e => { const d = form(e); if (!(Number(d.price) >= 0)) return say("Enter a valid price.", true); await updateDoc(snap.ref, bd(d)); say("Changes saved."); mg(id); };
      const items = panel.querySelector(".items");
      const load = async () => {
        const rows = [];
        for (const [col, label] of [["lessons", "Lesson"], ["tests", "Test"], ["live", "Live class"]]) {
          (await getDocs(collection(db, "batches", id, col))).docs.forEach(s => {
            const b = h("button", { type: "button", text: "Delete" });
            b.onclick = async () => { if (confirm(`Delete this ${label.toLowerCase()}?`)) { await deleteDoc(s.ref); load(); } };
            rows.push(h("p", {}, `${label}: ${s.data().title} `, b));
          });
        }
        items.replaceChildren(...(rows.length ? rows : [h("p", { text: "No lessons, tests or live classes yet." })]));
      };
      panel.querySelector(".del").onclick = async () => {
        if (!confirm(`Delete "${x.title}" with all its lessons, tests and live classes? This cannot be undone.`)) return;
        for (const col of ["lessons", "tests", "live"]) for (const s of (await getDocs(collection(db, "batches", id, col))).docs) await deleteDoc(s.ref);
        await deleteDoc(snap.ref); say("Batch deleted."); mg(); refresh();
      };
      await load();
    };
    const mg = async openId => {
      const bs = (await getDocs(collection(db, "batches"))).docs;
      $("#mg").replaceChildren(...(bs.length ? bs.map(snap => {
        const x = snap.data(), panel = h("div", { hidden: "" }), open = h("button", { type: "button", text: "Manage" });
        open.onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) edit(snap, panel); };
        if (snap.id === openId) { panel.hidden = false; edit(snap, panel); }
        return h("div", { class: "box" }, h("p", { class: "tag", text: `${tagOf(x)} · ${rupee(x.price)} · ${x.published ? "Published" : "Hidden"}` }), h("h3", { text: x.title }), open, panel);
      }) : [h("p", { text: "No batches yet." })]));
    };
    const SF = $("#fS").elements, cfg0 = await loadSite();
    Object.keys(SITE_DEFAULTS).forEach(k => { if (SF[k]) SF[k].value = cfg0[k] || ""; });
    $("#fS").onsubmit = async e => {
      const d = form(e), out = {};
      for (const k of Object.keys(SITE_DEFAULTS)) {
        const v = (d[k] || "").trim().slice(0, 200);
        if (SOCIALS.some(([s]) => s === k) && v && !okUrl(v)) return say(`${k}: the link must start with https://`, true);
        out[k] = v;
      }
      await setDoc(doc(db, "settings", "site"), out); SITE_CFG = { ...SITE_DEFAULTS, ...out }; renderFooter(SITE_CFG); say("Site settings saved.");
    };
    await Promise.all([refresh(), pay(), dq(), mg()]);
  }
};

const GATED = new Set(["dashboard", "live", "test", "doubts"]);
onAuthStateChanged(auth, async u => {
  renderFooter(SITE_CFG); loadSite().then(renderFooter);
  const user = u && u.emailVerified ? u : null, a = $("#auth");
  a.textContent = user ? t("Sign out") : t("Log in");
  a.onclick = () => user ? signOut(auth).then(() => location.replace("index.html")) : location.assign("login.html");
  isAdmin = false; me = null;
  if (user) {
    try { isAdmin = (await getDoc(doc(db, "admins", user.uid))).exists(); } catch (e) {}
    try { const s = await getDoc(doc(db, "students", user.uid)); me = s.exists() ? s.data() : { none: true }; } catch (e) { me = null; }
  }
  $("#adminLink").hidden = !isAdmin;
  const page = document.body.dataset.page, gated = GATED.has(page) || (page === "batches" && new URLSearchParams(location.search).get("id"));
  if (user && !isAdmin && me && (me.none || !me.profileComplete) && gated) return location.replace("profile.html?setup=1&next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search));
  try { await pages[page]?.(user); } catch (e) { console.warn(e.code || e.message); say("Something went wrong. Please refresh and try again.", true); }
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
