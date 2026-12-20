import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, sendPasswordResetEmail, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, serverTimestamp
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
  signInForm.hidden = name !== "signin";
  registerForm.hidden = name !== "register";
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.panel === name));
  message("");
}
tabs.forEach(tab => tab.addEventListener("click", () => setPanel(tab.dataset.panel)));

if (!firebaseReady) {
  if (statusBox) statusBox.textContent =
    "Setup pending: Firebase project details have not been added yet. Public notes and quizzes continue to work. Account buttons are inactive until setup is completed by the adult project owner.";
  [signInForm, registerForm].forEach(form => {
    if (form) form.addEventListener("submit", event => {
      event.preventDefault();
      message("Account setup is not connected yet. Ask the parent/guardian project owner to complete the Firebase setup first.", true);
    });
  });
  const reset = document.getElementById("gvResetPassword");
  if (reset) reset.addEventListener("click", () => message("Password reset becomes available after Firebase setup.", true));
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  if (statusBox) statusBox.textContent = "Firebase configuration detected. Email verification is required for account access.";

  registerForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const email = document.getElementById("gvGuardianEmail").value.trim();
    const learnerName = document.getElementById("gvLearnerName").value.trim();
    const gradeLevel = document.getElementById("gvLearnerClass").value;
    const password = document.getElementById("gvRegisterPassword").value;
    const consent = document.getElementById("gvGuardianConsent").checked;
    if (!consent) return message("A parent or legal guardian must confirm this registration.", true);
    if (password.length < 8) return message("Please use at least 8 characters for the password.", true);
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
      message("Account created. Please open the verification email sent to the parent/guardian address, verify it, then sign in.");
      setPanel("signin");
    } catch (error) {
      message(error.message || "Could not create account. Please check the details and try again.", true);
    }
  });

  signInForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const email = document.getElementById("gvLoginEmail").value.trim();
    const password = document.getElementById("gvLoginPassword").value;
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      if (!credential.user.emailVerified) {
        try {
          await sendEmailVerification(credential.user);
          await signOut(auth);
          return message("Verification email has been sent again. Check the parent/guardian Gmail Inbox, Spam and Promotions folders, then open the latest email and tap Verify Email.", true);
        } catch (verificationError) {
          await signOut(auth);
          return message("Could not resend the verification email. Check internet connection, then try Sign in once more. If it still fails, ask the adult project owner to check Firebase Authentication email settings.", true);
        }
      }
      message("Signed in successfully.");
    } catch (error) {
      message(error.message || "Sign-in failed. Check the email and password.", true);
    }
  });

  document.getElementById("gvResetPassword")?.addEventListener("click", async () => {
    const email = document.getElementById("gvLoginEmail").value.trim();
    if (!email) return message("Enter the parent/guardian email first.", true);
    try {
      await sendPasswordResetEmail(auth, email);
      message("If the account exists, a password reset email has been sent.");
    } catch (error) {
      message(error.message || "Could not send reset email.", true);
    }
  });

  document.getElementById("gvSignOut")?.addEventListener("click", () => signOut(auth));

  onAuthStateChanged(auth, async user => {
    if (user && user.emailVerified) {
      signedInPanel.hidden = false;
      signInForm.hidden = true;
      registerForm.hidden = true;
      tabs.forEach(tab => tab.hidden = true);
      userSummary.textContent = `Signed in as ${user.email}. Your private student account is active.`;
    } else {
      signedInPanel.hidden = true;
      tabs.forEach(tab => tab.hidden = false);
      if (signInForm && registerForm) setPanel("signin");
    }
  });
}
