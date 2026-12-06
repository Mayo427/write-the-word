# Publishing Write the Word: App Store, Google Play, and the web

All three come from the same `www/` folder. Nothing has to be installed on your PC:
GitHub stores the code, GitHub Pages hosts the web version, and Codemagic builds the iPhone and Android apps
in the cloud (it has Macs, so you don't need one).

## 0. Before you start: decide these (they're hard to change later)

- **App ID** (`appId` in `capacitor.config.json`, also `bundle_identifier` in `codemagic.yaml`):
  set to `com.writethewordapp.app` (your domain, reversed).
  It is permanent once the app is published.
- **App name:** "Write the Word". Search both stores first; if it's taken, change `appName` and `name` in
  `www/manifest.webmanifest`.
- **Your logo:** replace the files in `assets/` (see "Your logo" below).
- **Privacy page:** put your support email in `www/privacy.html` (look for the TODO).
- **NKJV for everyone (optional):** put your API.Bible key in `www/config.js`. Check that your API.Bible plan allows use in a
  public app; NKJV may need separate approval from them.

## 1. Accounts you need

| What | Cost | Link |
|---|---|---|
| Supabase (sign-in + saved progress) | free tier | supabase.com |
| GitHub | free | github.com |
| Apple Developer Program | $99 / year | developer.apple.com/programs |
| Google Play Console | $25 once | play.google.com/console |
| Codemagic | free tier (500 build minutes/month) | codemagic.io |

## 1b. Accounts: username + password sign-in (Supabase)

The app opens on a sign-in screen; people sign in or create an account (username + password, no email),
and their progress is saved to that account and synced between devices. Set it up once:

1. Create a project at supabase.com (any name and region; save the database password somewhere safe).
2. **SQL Editor → New query** → paste all of `supabase/setup.sql` → **Run**. This makes the progress table,
   the privacy rules (each account can only see its own data), and the "Delete account" function.
3. **Authentication → Sign In / Providers → Email**: keep Email enabled, turn **Confirm email OFF**.
   (Usernames become hidden login IDs like `sam@example.com`; no email is ever sent.)
4. **Project Settings → API Keys**: copy the **publishable** key (`sb_publishable_…`) into `www/config.js`
   as `supabaseAnonKey`, and the project URL (`https://<project-ref>.supabase.co`) as `supabaseUrl`.
   The publishable key is meant to be public. Never put a secret key in the app.
   **Done for this project:** `write-the-word` (ref `mewjhpqyudqlxmtxgdhb`) is set up and connected.
5. Reload the app: the sign-in screen appears. Create an account to test.

Notes:
- With `supabaseUrl` empty, sign-in is off and the app runs without it (handy for testing).
- There's no password reset (no email). People can still delete their account from ☰ → Account.
- Once you're signed in, the app keeps working offline and syncs when it's back online.
- **Apple review:** Apple sometimes pushes back on apps that require an account before use. If they do,
  the reply is that accounts exist to save and sync each person's progress across devices, and that
  accounts can be deleted in-app (guideline 5.1.1(v)). If they still object, sign-in can be made optional.
- **Store privacy forms:** you now collect *User ID* (username) and *User content* (progress/notes),
  linked to the user, used for *App functionality* only, not for tracking. Google Play's Data safety
  form also asks if users can request deletion: yes, in the app.

## 2. Put the code on GitHub (also gives you the web version)

1. Create a new repository on github.com, e.g. `bible-typer`.
2. Upload everything in this folder (drag and drop on the repo page works). `.gitignore` already
   keeps secrets and generated folders out.
3. Repo → **Settings → Pages → Source: GitHub Actions**. The included workflow
   (`.github/workflows/pages.yml`) publishes `www/` on every push.
4. Your web app is live at `https://<your-username>.github.io/bible-typer/`. Anyone can open it and,
   on a phone, choose "Add to Home Screen" / "Install app".

### 2b. Your own address: writethewordapp.org

1. Buy `writethewordapp.org` from a domain seller (Cloudflare, Namecheap, Porkbun…), about $10–15 a year.
2. In the seller's **DNS** settings add:

   | Type | Name | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `<your-github-username>.github.io` |

   (On Cloudflare, set these to **DNS only** — grey cloud — so GitHub can issue the HTTPS certificate.)
3. GitHub repo → **Settings → Pages → Custom domain**: type `writethewordapp.org` → Save. When the check
   turns green (minutes to a few hours), tick **Enforce HTTPS**.
4. The site is now at `https://writethewordapp.org` (and `www.` redirects to it). `www/CNAME` already
   holds the name.

## 3. Android → Google Play

1. **Upload key** (signs your app). Easiest: in Codemagic → Team settings → Code signing identities →
   Android keystores → generate or upload one, and name it `writetheword_upload`. **Back the keystore and
   passwords up somewhere safe.**
2. **Play Console:** Create app → fill in name, category (Books & Reference or Education), privacy policy URL
   (`https://writethewordapp.org/privacy.html`), content rating questionnaire, Data safety (the app
   collects no data).
3. **Service account** so Codemagic can upload: Play Console → Setup → API access → create a service account
   with "Release manager" rights, download its JSON key. In Codemagic, make an environment group
   `google_play` with variable `GCLOUD_SERVICE_ACCOUNT_CREDENTIALS` = that JSON (mark it secure).
4. In Codemagic, add the GitHub repo and run the **Android → Google Play** workflow.
5. Google requires the **very first** upload to be done by hand: download the `.aab` from the Codemagic build
   page and upload it in Play Console → Testing → Internal testing. After that Codemagic uploads automatically.
6. New personal developer accounts must run a closed test with testers for a while before going to
   production; Play Console walks you through it.

## 4. iPhone → App Store

1. **App Store Connect:** My Apps → + New App → bundle ID = your App ID, name, primary language, SKU.
2. **API key for Codemagic:** App Store Connect → Users and Access → Integrations → App Store Connect API →
   generate a key with "App Manager" access. In Codemagic → Team settings → Integrations → App Store Connect,
   add it with the name `WriteTheWordASC`.
3. In Codemagic, run **iOS → App Store (TestFlight)**. It creates certificates and profiles for you, builds,
   and uploads to TestFlight.
4. Test on your iPhone with the TestFlight app.
5. In App Store Connect, fill in the listing (screenshots, description, privacy: "Data Not Collected",
   privacy policy URL `https://writethewordapp.org/privacy.html`), pick the build, and **Submit for Review**.

## 5. Store listing material (already made)

- `store/screenshots/iphone-6.9-*.png`: 1290×2796, for the App Store's 6.9" iPhone slot.
- `store/screenshots/android-phone-*.png`: 1080×1920, for Google Play phone screenshots.
- Suggested short description (80 chars):
  *Type out the whole Bible, verse by verse, and memorize scripture.*
- Suggested full description:
  > Write the Bible out yourself, one verse at a time. Write the Word shows each verse in grey and fills it in
  > as you type, marking any mistakes. Go book by book from the first verse to the last, and watch your own
  > handwritten Bible grow.
  >
  > Memorize mode hides a few words at first, then more as you get them right, until you can write the
  > whole verse or chapter from memory. Start with the most-loved verses or choose your own.
  >
  > • King James Version built in, works offline
  > • Free downloads in 25+ languages: Berean Standard, ASV, Young's Literal, Reina-Valera, Louis Segond,
  >   Luther, Riveduta, Almeida, Synodal, Chinese Union, Japanese Kougo-yaku, Korean Revised, Hindi, Tamil,
  >   Telugu, Bengali and more
  > • NKJV and NASB through API.Bible
  > • Highlights and notes: hold any verse
  > • Speed, accuracy, and daily streak
  > • Light, Off-white and Dark themes, several fonts
  > • Sign in with just a username and password: your progress is saved and follows you to any device
  > • No ads, no tracking

## Bible text licences

- Most free versions are public domain (scrollmapper/bible_databases on GitHub, getBible.net).
- `www/downloads/*.json.gz` (Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Punjabi) are the
  Indian Revised Version © Bridge Connectivity Solutions, CC BY-SA 4.0, from eBible.org. The app credits them in
  ☰ → bottom of the menu. They were converted to compact JSON with cross-reference notes removed; under
  CC BY-SA those converted files are shared under the same licence.
- NKJV (Thomas Nelson) and NASB (Lockman Foundation) are only reached through API.Bible with a key; check that
  your API.Bible plan allows them in a public app.

## Your logo

Replace these with your own designs (same names and sizes), then rebuild:

| File | Size | Notes |
|---|---|---|
| `assets/icon-only.png` | 1024×1024 | Full square icon, no transparency (iOS + Android legacy) |
| `assets/icon-foreground.png` | 1024×1024 | Android adaptive icon: logo on transparent, keep it inside the middle ~66% |
| `assets/icon-background.png` | 1024×1024 | Android adaptive background (solid colour is fine) |
| `assets/splash.png` | 2732×2732 | Opening screen, light: logo small in the centre, plenty of margin |
| `assets/splash-dark.png` | 2732×2732 | Opening screen, dark mode |
| `www/icons/icon-192.png`, `icon-512.png`, `maskable-512.png` | as named | Web version / home-screen icon |

The cloud build turns `assets/` into every size Apple and Google need (`@capacitor/assets`).

## Updating the app later

1. Edit files in `www/`.
2. Bump `CACHE` in `www/sw.js` (web) and `VERSION_NAME` in `codemagic.yaml` (stores), e.g. `1.0.1`.
3. Push to GitHub → the web version updates by itself; run the two Codemagic workflows for the stores.
