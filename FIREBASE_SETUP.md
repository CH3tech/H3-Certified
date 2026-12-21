# Turn on accounts, portfolio uploads and other Firebase features

The site works without Firebase, but sign-in, libraries, reviews, portfolio publishing, and media uploads stay off until you finish these steps.

1. Go to https://console.firebase.google.com, sign in with a Google account, click **Add project**, name it, and finish (Analytics can be off).
2. **Build > Authentication > Get started > Sign-in method.** Enable **Email/Password** and **Google** (pick a support email).
3. **Authentication > Settings > Authorized domains > Add domain.** Add `YOUR-USERNAME.github.io` (and your custom domain later). `localhost` is already allowed. If you use Live Server, also add `127.0.0.1`.
4. **Build > Firestore Database > Create database.** Pick a region near you and start in **production mode**.
5. **Firestore > Rules.** Replace everything with the contents of `firestore.rules` from this folder and click **Publish**. These rules enforce the owner account, delegated roles, maintenance mode, and admin actions. Republish the rules whenever this file changes; editing or pushing it to GitHub does not update Firebase.
6. **Build > Storage > Get started.** Create the default bucket. Check Firebase's current billing requirements before enabling Storage. In **Storage > Rules**, publish the contents of `storage.rules` from this folder. These rules allow signed-in members to view portfolio media while the site is open, restrict uploads to their owner, allow Admins to delete media, and limit Moderator deletion to reported posts.
7. **Project settings (gear) > Your apps > Web (`</>`).** Register an app, then copy the `firebaseConfig` values (including `storageBucket`) into `firebase-config.js`. Confirm `storageBucket` matches the bucket you created.
8. Reload the site through Live Server. Create an account, choose a username, and test the library, review, and portfolio features. The Portfolio tab lists all member uploads in pages for signed-in users, and each account has a shareable live page at `#portfolio/username`. Members can comment, use another post's details as a credited template, and optionally select a certification saved in their library, in progress, or completed; its status is shown on the post. Portfolio uploads support up to five JPG, PNG, WebP, or GIF images (10 MB each) and MP4, WebM, or MOV videos (50 MB each).
9. Sign in with **h3.tech.inc@gmail.com** using a verified Firebase account and open **Account > Admin portal**. The Owner can grant Admin, Moderator, and Editor roles by account email or Firebase UID. A user must sign in once after this setup for email lookup to work. Admins can manage updates, maintenance mode, reports, and portfolio content; Moderators can remove only reported content; Editors can manage updates. Published updates receive a sequential version and date/time, and the Updates page history dropdown shows 10 entries per page. Only the Owner can assign or revoke roles.

Notes
- The Firebase web config is not a secret. The Firestore and Storage rules protect account data and enforce admin permissions; hiding the portal link is not the security boundary.
- Maintenance mode gates the regular app UI, most user-facing Firestore writes, and portfolio-media reads. Static files such as HTML and JavaScript may still be reachable by direct URL.
- Members must mark a program as completed in their library before they can post, edit, or delete their review. Everyone can still view program reviews and ratings.
- Curated, visitor-facing code release notes are stored in `release-notes.json` and appear alongside admin-posted updates. Add a new versioned entry there when shipping a user-visible code change; leave admin-only changes out.
- Portfolio posts, comments, and uploaded media are visible only to signed-in members. Only publish content you have permission to share; details copied into a new post retain a visible source credit, while media is never copied.
- User-entered text is checked by a best-effort filter for common profanity, explicit or threatening language, and common contact/ID patterns. It is not complete moderation: it can miss variants and context, and it does not inspect photo/video or resume file contents. Sign-in email and password are handled by Firebase Authentication and are not screened.
- Reviews are public and show the reviewer's display name (or the part of their email before the @). Portfolio comments are visible to signed-in members and show the commenter's display name.
- To review or remove a portfolio comment, open **Firestore > portfolio > [post] > comments**. Users can delete their own comments; portfolio owners can also delete comments on their posts.
- The owner-only account directory stores the email from Firebase Authentication so the Owner can look up accounts when delegating roles.
- Free-tier limits are generous for a small site, but check Firebase's current pricing page.
