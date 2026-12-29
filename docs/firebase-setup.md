# Turn on "Continue with Google"

The website version of The System uses Firebase for Google sign-in and for saving
each player's progress (Firestore). It fits in Firebase's free Spark plan, so you
don't need to add a card. This takes about 10 minutes, all in the browser.

Firebase moves its menus around now and then. If a name below doesn't match, look for
**Authentication** and **Firestore** in the left menu.

## 1. Create the Firebase project
1. Go to https://console.firebase.google.com and sign in with your Google account.
2. Create a new project and name it, for example `the-system`. Google Analytics is not
   needed.

## 2. Turn on Google sign-in
1. In the left menu open **Security → Authentication** (older consoles: **Build →
   Authentication**), then **Get started**.
2. On the **Sign-in method** tab choose **Google**, switch it on, pick a support email
   and **Save**. People may see that email when they sign in.

## 3. Create the database
1. In the left menu open **Databases & Storage → Firestore** (older consoles: **Build →
   Firestore Database**), then **Create database**.
2. Choose **Standard edition** and keep the default database ID.
3. Pick a location close to you, for example `asia-south1` (Mumbai). It can't be changed
   later.
4. Start in **production mode**, not test mode: test mode lets anyone read and change
   the data. The real rules come from `firestore.rules` in step 5.

## 4. Get the web config
1. On the project overview page click the web icon `</>`, give the app a nickname, leave
   Firebase Hosting unticked if it asks, and click **Register app**.
2. Copy the `firebaseConfig` object it shows into `js/firebase-config.js`, replacing
   `null`. (Or paste it to Claude and it will do this.) You can find it again under
   **Project settings → General → Your apps**.

These values are not secret: every visitor's browser gets them. The rules in
`firestore.rules` are what keep each player's save private.

## 5. Put the site online (Firebase Hosting)
The easiest way needs nothing installed. In the Firebase console, open **Cloud Shell**
from the menu on the right. The Firebase command is already there and signed in as you.
Then run these one after another:

```bash
git clone https://github.com/PranayaCodes/System.git
```

```bash
cd System
```

```bash
firebase deploy --project YOUR-PROJECT-ID
```

To update the site later, run `git pull` in that folder and deploy again.

On your own computer with Node.js installed, run `npx firebase-tools login` once and
then `npx firebase-tools deploy --project YOUR-PROJECT-ID` in this folder.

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

## Friends
Friends (on the People screen) need nothing extra in the console, but they do need the
newest `firestore.rules`. If you deployed the site before friends existed, deploy again:

```bash
npx firebase-tools deploy --only firestore:rules,hosting --project YOUR-PROJECT-ID
```

- `cards/<your id>`: what friends see. Readable by you and the friends you accepted.
- `codes/<code>`: your invite code. Someone signed in can look up a code they were
  given, but nobody can list codes.
- `links/<two ids>`: a request or friendship, with the latest cheers, the next plan and
  this week's team quest. Readable by those two people only.

The app reads these when you open People, not all the time, so a small group of
friends should stay well inside the free plan. If you delete a player in Firebase
Authentication, their documents stay: ask them to use **Turn off friends** first.
