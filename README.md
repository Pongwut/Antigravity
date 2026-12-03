# Antigravity — Firebase Hosting Starter

Static website configured for **Firebase Hosting** with **GitHub Actions** CI/CD (PR preview channels + live deploy on merge to `main`).

## Project Structure

- `public/` — Static site assets (`index.html`, `404.html`, `styles.css`, `app.js`)
- `firebase.json` — Hosting configuration (`public`, `cleanUrls`, headers, emulator port)
- `.firebaserc` — Firebase project alias (`default`)
- `.github/workflows/firebase-hosting-pull-request.yml` — Deploys 7-day preview channels on PRs to `main`
- `.github/workflows/firebase-hosting-merge.yml` — Deploys to the `live` channel on push to `main`

## Connect to Your Firebase Project

1. **Set your Firebase Project ID**
   Replace `YOUR_FIREBASE_PROJECT_ID` in:
   - `.firebaserc`
   - `.github/workflows/firebase-hosting-pull-request.yml`
   - `.github/workflows/firebase-hosting-merge.yml`

2. **Add the GitHub Actions secret (`FIREBASE_SERVICE_ACCOUNT`)**
   - In Google Cloud / Firebase Console, create or select a service account with the **Firebase Hosting Admin** role and download its JSON key.
   - In GitHub, go to **Settings → Secrets and variables → Actions** and add a repository secret named `FIREBASE_SERVICE_ACCOUNT` containing the full JSON key.
   - *(Alternatively, run `npx -y firebase-tools@latest init hosting:github` locally to let the Firebase CLI create the service account and secret automatically.)*

## Local Development

Run the Firebase Hosting emulator (serves at `http://localhost:5000`):

```bash
npx -y firebase-tools@latest emulators:start --only hosting
```

## Manual Deployments

Deploy to the live site:

```bash
npx -y firebase-tools@latest deploy --only hosting
```

Deploy to a temporary preview channel:

```bash
npx -y firebase-tools@latest hosting:channel:deploy preview-name --expires 7d
```
