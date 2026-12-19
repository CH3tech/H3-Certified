# Turn on accounts, portfolio uploads and other Firebase features

The site works without Firebase, but sign-in, libraries, reviews, portfolio publishing, and media uploads stay off until you finish these steps.

1. Go to https://console.firebase.google.com, sign in with a Google account, click **Add project**, name it, and finish (Analytics can be off).
2. **Build > Authentication > Get started > Sign-in method.** Enable **Email/Password** and **Google** (pick a support email).
3. **Authentication > Settings > Authorized domains > Add domain.** Add `YOUR-USERNAME.github.io` (and your custom domain later). `localhost` is already allowed. If you use Live Server, also add `127.0.0.1`.
4. **Build > Firestore Database > Create database.** Pick a region near you and start in **production mode**.
5. **Firestore > Rules.** Replace everything with the contents of `firestore.rules` from this folder and click **Publish**.
6. **Build > Storage > Get started.** Create the default bucket. Check Firebase's current billing requirements before enabling Storage. In **Storage > Rules**, publish the contents of `storage.rules` from this folder. These rules allow signed-in members to view portfolio media and restrict uploads and deletes to the signed-in owner.
7. **Project settings (gear) > Your apps > Web (`</>`).** Register an app, then copy the `firebaseConfig` values (including `storageBucket`) into `firebase-config.js`. Confirm `storageBucket` matches the bucket you created.
8. Reload the site through Live Server. Create an account, choose a username, and test the library, review, and portfolio features. The Portfolio tab lists all member uploads in pages for signed-in users, and each account has a shareable live page at `#portfolio/username`. Members can comment, use another post's details as a credited template, and optionally select a certification they marked complete in their account. Portfolio uploads support up to five JPG, PNG, WebP, or GIF images (10 MB each) and MP4, WebM, or MOV videos (50 MB each).

Notes
- The Firebase web config is not a secret. The Firestore and Storage rules protect account data and restrict portfolio uploads to their owner.
- Portfolio posts, comments, and uploaded media are visible only to signed-in members. Only publish content you have permission to share; details copied into a new post retain a visible source credit, while media is never copied.
- User-entered text is checked by a best-effort filter for common profanity, explicit or threatening language, and common contact/ID patterns. It is not complete moderation: it can miss variants and context, and it does not inspect photo/video or resume file contents. Sign-in email and password are handled by Firebase Authentication and are not screened.
- Reviews are public and show the reviewer's display name (or the part of their email before the @). Portfolio comments are visible to signed-in members and show the commenter's display name.
- To review or remove a portfolio comment, open **Firestore > portfolio > [post] > comments**. Users can delete their own comments; portfolio owners can also delete comments on their posts.
- Free-tier limits are generous for a small site, but check Firebase's current pricing page.
