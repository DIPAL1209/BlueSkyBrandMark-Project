import admin from "firebase-admin";

// Ye file sirf backend (API routes) mein use hogi, kabhi frontend mein import mat karna.
// Firebase console → Project Settings → Service Accounts → Generate new private key
// se milne wali JSON file ke 3 fields yahan env variables se aa rahe hain.

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // .env file mein newlines "\n" text ke roop mein save hoti hain,
      // isliye unhe wapas asli newline mein convert karna padta hai.
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

export const db = admin.firestore();
