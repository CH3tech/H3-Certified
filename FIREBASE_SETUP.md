# Turn on accounts, portfolio uploads and other Firebase features

The site works without Firebase, but sign-in, libraries, reviews, and portfolio publishing stay off until you finish these steps.

1. Go to https://console.firebase.google.com, sign in with a Google account, click **Add project**, name it, and finish (Analytics can be off).
2. **Build > Authentication > Get started > Sign-in method.** Enable **Email/Password** and **Google** (pick a support email).
3. **Authentication > Settings > Authorized domains > Add domain.** Add `YOUR-USERNAME.github.io` (and your custom domain later). `localhost` is already allowed. If you use Live Server, also add `127.0.0.1`.
4. **Build > Firestore Database > Create database.** Pick a region near you and start in **production mode**.
5. **Firestore > Rules.** Replace everything with the contents of `firestore.rules` from this folder and click **Publish**. These rules enforce the owner account, delegated roles, maintenance mode, and admin actions. Republish the rules whenever this file changes; editing or pushing it to GitHub does not update Firebase.
6. Portfolio photo, video, and file uploads are currently unreleased; you can publish text-only posts without configuring storage. Firebase Storage is needed only if you want older Portfolio media stored there to remain accessible. If you use it, create the bucket, publish `storage.rules`, and set the matching `storageBucket` in the web config.
7. **Project settings (gear) > Your apps > Web (`</>`).** Register an app, then copy the `firebaseConfig` values into `firebase-config.js`. If you use Firebase Storage for older uploads, confirm `storageBucket` matches that bucket.
8. Reload the site through Live Server. Create an account, choose a username, and test the library, review, and portfolio features. The Portfolio tab shows a clearly labeled example post and lists existing member posts for signed-in users; each account has a shareable live page at `#portfolio/username`. Members can comment on existing posts and see any certification details displayed. Creating new posts and uploading photo, video, or files are currently unreleased; Firestore rules block new post writes.
9. Sign in with **h3.tech.inc@gmail.com** using a verified Firebase account and open **Account > Admin portal**. The Owner can grant Admin, Moderator, and Editor roles by account email or Firebase UID. A user must sign in once after this setup for email lookup to work. Admins can manage updates, maintenance mode, reports, and portfolio content; Moderators can remove only reported content; Editors can manage updates. Published updates receive a sequential version and date/time, and the Updates page history dropdown shows 10 entries per page. Only the Owner can assign or revoke roles.

Notes
- The Firebase web config is not a secret. The Firestore and Storage rules protect account data and enforce admin permissions; hiding the portal link is not the security boundary.
- Maintenance mode gates the regular app UI, most user-facing Firestore writes, and portfolio-media reads. Static files such as HTML and JavaScript may still be reachable by direct URL.
- Members must mark a program as completed in their library before they can post, edit, or delete their review. Everyone can still view program reviews and ratings.
- Curated, visitor-facing code release notes are stored in `release-notes.json` and appear alongside admin-posted updates. Add a new versioned entry there when shipping a user-visible code change; leave admin-only changes out.
- Existing Portfolio posts and comments are available only to signed-in members. New post creation and photo, video, and file uploads are currently unreleased. If R2 media is enabled in a future release, every media request will require a valid Firebase sign-in token. Only share content you have permission to post.
- User-entered text is checked by a best-effort filter for common profanity, explicit or threatening language, and common contact/ID patterns. It is not complete moderation: it can miss variants and context, and it does not inspect photo/video or resume file contents. Sign-in email and password are handled by Firebase Authentication and are not screened.
- Reviews are public and show the reviewer's display name (or the part of their email before the @). Portfolio comments are visible to signed-in members and show the commenter's display name.
- Account language preferences are saved in each user's profile. The first rollout supports English, Spanish, Simplified Chinese, French, and German for navigation and core account controls; keep the language list in `i18n.js` and the matching Firestore rules allowlist in sync, then publish the rules.
- To review or remove a portfolio comment, open **Firestore > portfolio > [post] > comments**. Users can delete their own comments; portfolio owners can also delete comments on their posts.
- The owner-only account directory stores the email from Firebase Authentication so the Owner can look up accounts when delegating roles.
- Free-tier limits are generous for a small site, but check Firebase's current pricing page.
