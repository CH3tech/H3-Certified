# Free Certifications for College Students

Static site (no server): `index.html` reads `courses.json`. Free programs and paid programs are shown in separate sections. A paid program is any entry with `"paid": true`.

## Put it online (GitHub Pages, free)
1. Create a GitHub account, then **New repository** (public). Name it e.g. `free-certs`.
2. In VS Code: install Git, then `File > Open Folder` on this folder. Open the terminal and run:
   ```
   git init
   git add .
   git commit -m "First version"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/free-certs.git
   git push -u origin main
   ```
3. On GitHub: **Settings > Pages > Build and deployment > Deploy from a branch > main / (root) > Save**.
4. After about a minute the site is at `https://YOUR-USERNAME.github.io/free-certs/`.
5. Edit `index.html` and replace `YOUR-USERNAME/YOUR-REPO` in the `REPO` line with your real repo so the "Suggest it" link works.
6. **Actions tab > Check links > Run workflow** to run the first link check. It also runs every Monday and opens an Issue listing dead links.
7. Optional: buy a domain, then Pages > Custom domain. Add the site to Google Search Console so it can be found.

## Accounts, library and reviews
Follow `FIREBASE_SETUP.md`. Until then the site runs with these features switched off.

## Add or update a course
Edit `courses.json` (copy an existing entry). Rules: `link` must start with `https://` and go to the official provider page; set `"paid": true` for anything that costs money; free means the learning (and ideally the certificate) costs nothing. Commit and push; the site updates in about a minute.
Students can suggest courses through **Issues > New issue > Suggest a course**. Review each suggestion, test the link, then add it yourself.

## Project tutorials
Project suggestions are in `projects.json`. Add a `resources` array to link relevant YouTube videos to each project; each resource needs a title, channel, and canonical `https://www.youtube.com/watch?v=VIDEO_ID` URL. The Projects page displays video links in a separate resource section.

## Content security policy
`index.html` enforces a Content Security Policy that limits scripts to this site and the Firebase, Google sign-in/reCAPTCHA, and version-pinned Three.js, PDF.js, and Mammoth sources the app uses. Inline script elements and HTML event-handler attributes are disallowed; inline styles remain allowed for the current interface. Resume matching reads PDF/DOCX text in the browser; it does not send resume contents to jsDelivr or an AI service. GitHub Pages does not provide configurable response headers, so this policy is delivered as a meta tag. Meta policies cannot use Report-Only mode or enforce `frame-ancestors`; those require a host or CDN that can set HTTP headers.

## Make money without losing trust
Best fit for this site, in order:
1. **Affiliate links in the Paid section only.** Many providers (Coursera, Udemy, LinkedIn Learning and others) run affiliate programs; check each one's current terms and sign up. Put the affiliate URL in `link`. Keep the disclosure line already on the page (the FTC requires clear disclosure). Never let a commission decide what appears in the Free section.
2. **Donations / sponsorship.** GitHub Sponsors, Ko-fi or Buy Me a Coffee, linked in the footer.
3. **Digital products.** A resume template pack or a "how to list certifications" guide, sold on Gumroad or Payhip and linked from the site.
4. **Newsletter.** Free signup (Buttondown, Substack) for new-course alerts; later add a clearly labeled sponsor slot.
5. **Display ads** (e.g. Google AdSense). Need meaningful traffic and original content; low earnings at first.
Add a Privacy page once you use analytics, ads, or a newsletter. Label sponsored items as such. Don't claim a certificate guarantees a job.

## Link checking, honestly
`scripts/check-links.js` flags dead (404/410/network) links. Some sites block bots (403/429); those appear under "Needs manual check", so open them yourself. Entries with `"linkStatus": "unverified"` were not confirmed live when the file was made: run the check and fix them first.
