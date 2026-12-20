import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, sendPasswordResetEmail, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, getDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, firebaseReady } from "./firebase-config.js";

const statusBox = document.getElementById("backendStatus");
const messageBox = document.getElementById("gvAccountMessage");
const signInForm = document.getElementById("gvSignInForm");
const registerForm = document.getElementById("gvRegisterForm");
const signedInPanel = document.getElementById("gvSignedIn");
const userSummary = document.getElementById("gvUserSummary");
const tabs = [...document.querySelectorAll(".account-tab")];

function message(text, isError = false) {
  if (!messageBox) return;
  messageBox.textContent = text;
  messageBox.classList.toggle("error", isError);
}
function setPanel(name) {
  if (signInForm) signInForm.hidden = name !== "signin";
  if (registerForm) registerForm.hidden = name !== "register";
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.panel === name));
  message("");
}
tabs.forEach(tab => tab.addEventListener("click", () => setPanel(tab.dataset.panel)));

if (!firebaseReady) {
  if (statusBox) statusBox.textContent = "Firebase setup is pending. Public learning features remain available.";
  [signInForm, registerForm].forEach(form => form?.addEventListener("submit", event => {
    event.preventDefault(); message("Account setup is not connected yet. Ask the adult project owner to finish Firebase setup.", true);
  }));
  document.getElementById("gvResetPassword")?.addEventListener("click", () => message("Password reset is unavailable until Firebase is configured.", true));
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  if (statusBox) statusBox.textContent = "Account service connected. Parent/guardian email verification is required.";

  registerForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const email = document.getElementById("gvGuardianEmail").value.trim();
    const learnerName = document.getElementById("gvLearnerName").value.trim();
    const gradeLevel = document.getElementById("gvLearnerClass").value;
    const password = document.getElementById("gvRegisterPassword").value;
    const consent = document.getElementById("gvGuardianConsent").checked;
    if (!consent) return message("A parent or legal guardian must confirm this registration.", true);
    if (password.length < 8) return message("Use at least 8 characters for the password.", true);
    try {
      message("Creating account…");
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "profiles", credential.user.uid), {
        learnerName, gradeLevel, guardianEmail: email,
        role: "student", createdAt: serverTimestamp()
      });
      await sendEmailVerification(credential.user);
      await signOut(auth);
      registerForm.reset();
      setPanel("signin");
      message("Account created. A verification email was sent to the parent/guardian. Verify it before signing in.");
    } catch (error) {
      const friendly = error.code === "auth/email-already-in-use"
        ? "This email already has an account. Use Sign in or Forgot password."
        : (error.message || "Could not create account. Please try again.");
      message(friendly, true);
    }
  });

  signInForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const email = document.getElementById("gvLoginEmail").value.trim();
    const password = document.getElementById("gvLoginPassword").value;
    try {
      message("Signing in…");
      const credential = await signInWithEmailAndPassword(auth, email, password);
      if (!credential.user.emailVerified) {
        try {
          await sendEmailVerification(credential.user);
          await signOut(auth);
          return message("Verification email resent. Check Inbox, Spam and Promotions, then use the newest verification email.", true);
        } catch (verificationError) {
          await signOut(auth);
          return message("Could not resend verification email. Check your connection and try again later.", true);
        }
      }
      message("Signed in successfully.");
    } catch (error) {
      const friendly = error.code === "auth/invalid-credential"
        ? "Email or password is incorrect. Check both, or use Forgot password."
        : (error.message || "Sign-in failed. Please try again.");
      message(friendly, true);
    }
  });

  document.getElementById("gvResetPassword")?.addEventListener("click", async () => {
    const email = document.getElementById("gvLoginEmail").value.trim();
    if (!email) return message("Enter the parent/guardian email first.", true);
    try {
      await sendPasswordResetEmail(auth, email);
      message("If the account exists, a password reset email has been sent.");
    } catch (error) { message(error.message || "Could not send reset email.", true); }
  });

  document.getElementById("gvSignOut")?.addEventListener("click", () => signOut(auth));

  onAuthStateChanged(auth, async user => {
    if (user && user.emailVerified) {
      if (signedInPanel) signedInPanel.hidden = false;
      if (signInForm) signInForm.hidden = true;
      if (registerForm) registerForm.hidden = true;
      tabs.forEach(tab => tab.hidden = true);
      let profileText = `Signed in as ${user.email}.`;
      try {
        const snapshot = await getDoc(doc(db, "profiles", user.uid));
        if (snapshot.exists()) {
          const profile = snapshot.data();
          const safeName = typeof profile.learnerName === "string" ? profile.learnerName : "Learner";
          const safeClass = typeof profile.gradeLevel === "string" ? profile.gradeLevel : "Class not set";
          profileText = `Welcome, ${safeName}! ${safeClass}. Parent/guardian account: ${user.email}. Your account is signed in.`;
        } else {
          profileText += " Your learner profile is not available yet; ask the adult project owner to review the database rules.";
        }
      } catch (_) {
        profileText += " Profile details could not be loaded right now.";
      }
      if (userSummary) userSummary.textContent = profileText;
    } else {
      if (signedInPanel) signedInPanel.hidden = true;
      tabs.forEach(tab => tab.hidden = false);
      if (signInForm && registerForm) setPanel("signin");
    }
  });
}
