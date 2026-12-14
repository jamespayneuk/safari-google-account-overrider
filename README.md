# Personal Google Default (Safari extension)

Opens Google Search, Gmail, Drive and other Google services on your **personal**
account, even when your work account is Google's default in Safari.

## How it works

Google picks an account from `?authuser=N` in the address, where `N` is the
account's number (0 = first signed in, 1 = second, ...).

- **Google Search** ignores `authuser` on a results page opened straight from
  the address bar. It only switches account when the search is typed into
  Google's own page. So when you search from Safari's address bar, the extension
  quickly opens `google.com/webhp?authuser=N` (Google's homepage on your
  personal account) and types your search into Google's search box for you.
  You'll see the homepage flash for a moment before the results appear.
- **Visiting google.com** goes to the homepage on your personal account.
- **Gmail, Drive, Docs, Calendar, Maps, Photos** are reloaded with
  `?authuser=N` added, but only when you arrive from outside Google (address
  bar, bookmark, Safari's start page or another site). Moving around inside
  Google is left alone, so you can still switch to your work account in Gmail
  or Drive's account menu.
- URLs that already pick an account (`/u/1/`, `?authuser=...`) are never touched.
- Your personal account must be signed in in Safari.

## Install (one-time, about 10 minutes)

### 1. Install Xcode
Get **Xcode** from the Mac App Store (free). Open it once so it finishes setting up.

### 2. Convert the extension into an Xcode project
Unzip this folder somewhere permanent, for example `~/Developer/PersonalGoogleDefault`.
Then in Terminal:

```bash
cd ~/Developer
xcrun safari-web-extension-converter PersonalGoogleDefault \
  --macos-only \
  --app-name "Personal Google Default" \
  --bundle-identifier com.yourname.personalgoogledefault
```

Replace `yourname` with anything unique to you. Xcode opens the new project.
(If Terminal asks whether to copy the files, either answer works.)

### 3. Sign and run it
1. In Xcode, click the project at the top of the left sidebar.
2. For **each** target (the app and the extension), open **Signing & Capabilities**
   and set **Team** to your Apple ID (Add an Account… if needed; a free Apple ID works).
3. Press **⌘R** (Product → Run). A small app window opens. You can close it.

### 4. Turn it on in Safari
1. Safari → Settings → **Advanced** → tick **Show features for web developers**.
2. If the extension doesn't appear in the next step: Develop menu →
   **Allow Unsigned Extensions** (Safari resets this every time it restarts, so
   signing with your Apple ID in step 3 is the better long-term fix).
3. Safari → Settings → **Extensions** → tick **Personal Google Default**.
4. Click **Always Allow on These Websites** (or allow it for the Google sites
   when prompted). Without this, the redirect can't run.

### 5. Set it up
Click the extension's toolbar icon and enter your personal account's **number**:
open Gmail on your personal account and look in the address bar for `/u/N/`
(for example `mail.google.com/mail/u/1/`). Enter that `N`. Then choose which
services to switch. Changes save instantly.

You can enter your email address instead, but Google Search ignores it, so
the number is recommended. If you ever sign out of every Google account and
sign back in, the numbers can change. Check Gmail's `/u/N/` again if things
stop working.

## Troubleshooting: still on the work account?
1. **Website access.** Safari → Settings → Extensions → Personal Google Default →
   **Edit Websites…** → set google.com, google.co.uk and the other Google sites
   (or "Other websites") to **Allow**. If they're set to "Ask", the extension
   never runs.
2. **Check the address bar after a search.** If it contains `authuser=` with
   your email, switch the setting to your account number (see Set it up).
   If it contains a number but the wrong account, check the number. If not, it isn't running:
   recheck step 1, and after rebuilding in Xcode, quit and reopen Safari.
3. **Personal account signed in?** Click your profile picture on google.com.
   Your personal account must be listed. If it isn't, use "Add another account".
4. **Address-bar suggestions.** Picking a Google suggestion while you type
   still goes through google.com/search, so it's covered. A "Top Hit" that
   opens a website directly skips Google, which is expected.

## Tips
- Keep **Google** as Safari's search engine (Settings → Search).
- To search on your work account, switch accounts with your profile picture on
  Google's results page, or turn the Google Search toggle off.
- If you use Safari Profiles, turn the extension on only in the profile where
  you want it.

## Files
| File | Purpose |
|------|---------|
| `manifest.json` | Extension definition and permissions (Google sites only) |
| `services.js` | List of services and the redirect rules |
| `content.js` | Runs as each Google page starts loading and redirects if needed |
| `options.html/.css/.js` | Settings page and toolbar popup |
| `icons/` | Toolbar and extension icons |

The extension stores only your email address and toggle choices, locally in
Safari. It sends nothing anywhere.
