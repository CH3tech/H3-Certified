# Turn on accounts, library, ratings and comments (Firebase, free tier)

The site works without this, but sign-in, libraries and reviews stay off until you finish these steps.

1. Go to https://console.firebase.google.com, sign in with a Google account, click **Add project**, name it, and finish (Analytics can be off).
2. **Build > Authentication > Get started > Sign-in method.** Enable **Email/Password** and **Google** (pick a support email).
3. **Authentication > Settings > Authorized domains > Add domain.** Add `YOUR-USERNAME.github.io` (and your custom domain later). `localhost` is already allowed. If you use Live Server, also add `127.0.0.1`.
4. **Build > Firestore Database > Create database.** Pick a region near you and start in **production mode**.
5. **Firestore > Rules.** Replace everything with the contents of `firestore.rules` from this folder and click **Publish**.
6. **Project settings (gear) > Your apps > Web (`</>`).** Register an app, then copy the `firebaseConfig` values (apiKey, authDomain, projectId, appId) into `firebase-config.js`.
7. Reload the site through Live Server. Create an account, add a program to your library, mark it complete, and leave a review to test.

Notes
- The Firebase web config is not a secret. The rules in step 5 are what protect the data: people can only edit their own library and their own reviews.
- Reviews are public and show the reviewer's display name (or the part of their email before the @). Say so on your privacy page.
- To remove an inappropriate comment, delete it in **Firestore > reviews**. Consider adding a report link before you promote the site widely.
- Free-tier limits are generous for a small site, but check Firebase's current pricing page.
