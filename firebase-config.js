// Copy values from the Firebase Console > Project settings > Your apps > Web app.
// This file is public with the website. Firebase web config is not a password.
// Never put service-account JSON, private keys, or admin credentials here.
export const firebaseConfig = {
  apiKey: "PASTE_FIREBASE_WEB_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  appId: "PASTE_FIREBASE_APP_ID"
};

export const firebaseReady = Object.values(firebaseConfig).every(
  value => typeof value === "string" && value.length > 0 && !value.startsWith("PASTE_")
);
