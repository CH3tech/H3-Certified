# H3 Certified: launch checklist

## 1. Database reads (done in code)
Nothing is read from Firebase when a page loads. Reviews load per course when "Rate & review" is opened (max 50), project ratings load once when the Projects tab opens (max 200), and portfolio entries load once when the Portfolio tab opens (newest 20). Check Firebase's current free-plan limits and watch Firestore > Usage after launch.

## 2. Project email
1. Create a new, separate email address for the project (for example a new Gmail or Proton account).
<<<<<<< HEAD
2. Replace `[YOUR EMAIL]` in `content/privacy.html` and `content/terms.html`.
=======
2. Done: `H3.tech.inc@gmail.com` is now in `content/privacy.html` and `content/terms.html`. Still to fill in: the operator name `[YOUR NAME OR ORGANIZATION]` in `content/privacy.html`.
>>>>>>> 8df6956 (Paging, themes, link fixes, contact email)
3. Use the same address for the Adzuna and USAJOBS sign-ups and as the Support contact.

## 3. Soft launch (5 to 10 students)
1. Share the site address with 5 to 10 students who are not your friends only. Ask them to: create an account, save two programs, mark one complete, rate a project, publish a portfolio entry, send one Support message, and delete the account.
2. Ask them to use phones as well as computers.
3. Read every Support message (Firebase console > Firestore > `support`). The first option, "Beta feedback", is for this.
4. Fix what they find, then invite more people.

## 4. Links
Run Actions > Check links. Links confirmed on 2026-12-12 carry a "Link last checked" date. Courses marked `"hidden": true` in courses.json are not shown; remove that line to show one again after you confirm it.
Not re-checked individually on 2026-12-12 (well-known provider home pages): CS50, IBM SkillsBuild, HubSpot Academy, freeCodeCamp, Kaggle Learn, OpenLearn, Simplilearn, MATLAB Onramp, SOLIDWORKS, Microsoft, AWS, Meta Blueprint, Forage, Salesforce, DeepLearning.AI, Hugging Face, MongoDB, CodeSignal, Semrush. The weekly Check links run will test them.

## 5. Adzuna
Their Terms of Service (developer.adzuna.com/docs/terms_of_service) say: any use in a product or service that generates revenue or leads needs a licence agreement; commercial, government or academic organisations get a 14-day trial; attribution (logo at least 116 x 23 px, "Jobs" linked to Adzuna) is required; terms can change. Email them before you add ads, affiliate links or other income. Until then you can leave the Adzuna keys out and rely on USAJOBS and the sample listings.
