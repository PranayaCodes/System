# Turn on "Continue with Google"

The website version of The System uses Firebase for Google sign-in and for saving
each player's progress (Firestore). It is free on Firebase's Spark plan. This takes
about 10 minutes and needs a computer for the last step.

## 1. Create the Firebase project
1. Go to https://console.firebase.google.com and sign in with your Google account.
2. Click **Create a project**, name it (for example `the-system`), and finish. Google
   Analytics is not needed.

## 2. Turn on Google sign-in
1. In the left menu open **Build → Authentication**, then **Get started**.
2. Under **Sign-in method**, choose **Google**, switch it on, pick your support email
   and **Save**.

## 3. Create the database
1. Open **Build → Firestore Database → Create database**.
2. Pick a location close to you (for example `asia-south1`, Mumbai) and start in
   **production mode**. The real rules come from `firestore.rules` in step 5.

## 4. Get the web config
1. Click the gear next to **Project Overview → Project settings**.
2. Under **Your apps**, click the web icon `</>`, give it a nickname, leave
   Firebase Hosting unticked, and **Register app**.
3. Copy the `firebaseConfig` object it shows into `js/firebase-config.js`, replacing
   `null`. (Or paste it to Claude and it will do this.)

These values are not secret. The rules in `firestore.rules` are what keep each
player's save private.

## 5. Put the site online (Firebase Hosting)
On a computer with Node.js installed, in this repository's folder:

```bash
npx firebase-tools login
```

```bash
npx firebase-tools deploy --project YOUR-PROJECT-ID
```

This uploads the app and the database rules. Your app is then live at
`https://YOUR-PROJECT-ID.firebaseapp.com` (and `.web.app`). Share the
`.firebaseapp.com` address: it is the same site as Google's sign-in page, so
sign-in also works on iPhones and in the installed app.

## Hosting somewhere else (GitHub Pages, Vercel...)
Add that address in Firebase under **Authentication → Settings → Authorized
domains**, or Google sign-in will refuse it.

## How it behaves
- The first screen is **Continue with Google**. "Try it without an account" keeps
  progress on that device only; signing in later moves that progress into the account.
- Saves live at `users/<your id>/save/profile` and `users/<your id>/days/<date>`.
- Inside claude.ai the app ignores Firebase and uses the claude.ai account instead.
