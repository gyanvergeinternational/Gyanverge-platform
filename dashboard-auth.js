// Protect the dashboard route. This is a client-side access gate backed by
// Firebase Authentication; Firestore security rules remain the authority for data access.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig, firebaseReady } from "./firebase-config.js";

const main = document.getElementById("dashboardContent");
const status = document.getElementById("dashboardAuthStatus");
const signOutButton = document.getElementById("dashboardSignOut");

function showStatus(message) {
  if (status) status.textContent = message;
}

if (!firebaseReady) {
  showStatus("Student sign-in is temporarily unavailable. Please return to the login page.");
  if (main) main.hidden = true;
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  onAuthStateChanged(auth, async user => {
    if (!user || !user.emailVerified) {
      if (user) await signOut(auth);
      window.location.replace("login.html?next=dashboard.html");
      return;
    }
    if (main) main.hidden = false;
    showStatus(`Signed in with the verified parent/guardian account: ${user.email}.`);
  });
  signOutButton?.addEventListener("click", async () => {
    await signOut(auth);
    window.location.replace("login.html");
  });
}
