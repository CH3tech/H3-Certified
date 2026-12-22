# Portfolio file storage setup (unreleased)

Portfolio photo, video, and file uploads are currently unreleased and disabled in the site. Do not deploy this Worker or configure R2 yet. This document records the setup steps for a future release. When enabled, the feature will use a private Cloudflare R2 bucket through a Cloudflare Worker, and every upload, media view, download, and removal request will require a valid Firebase sign-in token.

Uploads are accepted only for an existing Firestore Portfolio post owned by the signed-in account. Keep uploads disabled until the post-creation flow creates an authorized post before uploading its files; do not enable uploads while the client uploads first and creates the post afterward.

## 1. Create the R2 bucket

1. Create or sign in to a Cloudflare account and open **R2 Object Storage**.
2. Enable R2 billing if Cloudflare requires it, then create a bucket named `h3-certified-portfolio`.
3. Keep the bucket private. Do not enable public access or create a public custom domain for it.

Cloudflare's free allowances and prices may change, and usage above any free allowance can be billed. Review current R2 pricing, set account billing alerts or limits where available, and monitor usage.

## 2. Configure and deploy the Worker

Use a recent Node.js release and run these commands from the repository root:

```powershell
npx wrangler@latest login
npx wrangler@latest r2 bucket create h3-certified-portfolio
Set-Location workers\portfolio-storage
npx wrangler@latest deploy
```

If you created the bucket in the dashboard, skip the bucket-create command. Before deploying, check `wrangler.toml`:

- `FIREBASE_PROJECT_ID` must match the Firebase project's `projectId` in `firebase-config.js`.
- `ALLOWED_ORIGINS` must contain the exact website origins that should access the Worker, comma-separated. Keep the existing GitHub Pages origin if it is correct for your site; add your custom domain and development origins only if needed. Do not include URL paths or trailing slashes.
- The `PORTFOLIO_BUCKET` binding and `bucket_name` must match the private R2 bucket.

`wrangler deploy` prints the Worker URL, usually ending in `.workers.dev`.

## 3. Connect the site

Set `PORTFOLIO_STORAGE_URL` in `portfolio-storage-config.js` to the deployed Worker URL, without a trailing slash. For example:

```js
export const PORTFOLIO_STORAGE_URL = "https://h3-portfolio-storage.example.workers.dev";
```

Commit and publish the site change so the website uses the deployed Worker.

## 4. Publish Firestore rules

When the feature is released, open **Firestore Database > Rules** in Firebase Console, replace the rules with the current `firestore.rules` file, and publish them. The updated rules validate R2 media metadata and support text-only posts. Pushing the file to GitHub does not publish rules to Firebase.

Firebase Authentication and Firestore must be enabled as described in `FIREBASE_SETUP.md`. Firebase Storage is only needed if you want to keep serving older Portfolio uploads that were stored there; a future release may use R2 for new uploads.

## 5. Test

1. Open the published site and sign in.
2. Create a Portfolio post with a PDF, ZIP, TXT, or DOCX file. File-only posts are allowed.
3. Confirm that signed-in members can view and download it, and that signed-out visitors cannot retrieve media.
4. Confirm a photo or video post works, then delete a test post and verify its R2 files are removed.
5. Check the browser console and Worker logs if an operation fails. Common setup issues are an incorrect Worker URL, Firebase project ID, allowed origin, bucket name, or unpublished Firestore rules.

When released, Portfolio posts are intended to support up to five files total. Images are limited to 10 MB each, videos to 50 MB each, and downloadable files to 25 MB each. Supported download types are PDF, ZIP, TXT, and DOCX. R2 files will be private and fetched only after the app attaches the signed-in member's Firebase token; video data will be retrieved when a member selects **Load video**.
