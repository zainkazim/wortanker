# Deploying with Firebase

Nothing here has been done. Each step needs the owner's account and approval. Stay on the free Spark plan.

1. Create two Firebase projects, staging and production. Choose an EU Firestore region such as `eur3`. **The region cannot be changed later.**
2. Turn on Google under Authentication. Add your site's domain to the authorised domains.
3. Copy `.env.example` to `.env.local`. Set `VITE_BACKEND=firebase` and the web config values. Set `VITE_FIREBASE_AUTH_DOMAIN` to the domain the app is served from, such as `your-project.web.app`; otherwise current browsers block the sign-in redirect.
4. Deploy the rules: `npx firebase deploy --only firestore:rules --project <staging>`
5. Sign in once. It will be refused, because nobody is allowed yet. Copy your user ID from the Authentication page and create the document `allowlist/<your user ID>` in the Firestore console. An empty document is enough.
6. Run all tests, then `npm run build` for staging, and `npx firebase deploy --only hosting --project <staging>`.
7. On staging, check by hand:
   - Google sign-in on Chrome, Edge, Android and iPhone, and return to the page you started from
   - refresh on `/journey` and `/word/...`
   - airplane mode: answer, reconnect, see it sync
   - two devices: answer on both, open a batch on one
   - German voice, a screen reader, 200% zoom
   - export, sign out, delete
8. Run the seven-day pilot.
9. For production use `npm run build:release`, which needs the reviewed word list.

**Roll back:** Firebase console → Hosting → release history → Roll back. A word list version must never be reused.

**Costs:** each start reads one document per studied word, and each answer writes four documents. A daily session stays far below the free limits as listed in the brief, but check the current quotas first.

**Trust:** answers are scored in the browser. The rules keep other people out and block impossible changes, but the owner can still alter their own record.
