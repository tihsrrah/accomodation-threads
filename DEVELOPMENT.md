# Accommodation Threads — Development Guide

Technical documentation, configuration reference, and full UI screenshots for the [accomodation-threads](https://github.com/tihsrrah/accomodation-threads) Devvit app. For moderator setup and usage, see [README.md](./README.md).

---

## Tech Stack

* **Platform:** Reddit Devvit Web (`devvit.json`, `0.15.9`)
* **Frontend:** React, TypeScript, Tailwind CSS (`vite`)
* **Backend:** Hono, `@devvit/web/server`
* **Permissions:** `SUBMIT_COMMENT` (`asUser`)

---

## Project Structure

```text
accomodation-threads/
├── assets/
│   ├── post-card.png
│   ├── form.png
│   ├── comment-seeking.png
│   ├── comment-offering.png
│   ├── settings-menu.png
│   └── settings-post.png
├── src/
│   ├── client/
│   │   ├── splash.tsx       # Inline post card entrypoint (Regular 320px / Narrow 140px)
│   │   └── game.tsx         # Expanded listing submission form
│   ├── server/
│   │   ├── core/
│   │   │   └── post.ts      # createPost with heightPixels (140 / 320) & Redis tracking
│   │   ├── routes/
│   │   │   ├── api.ts       # GET /api/config, POST /api/submit-listing
│   │   │   ├── forms.ts     # Create megathread modal (title + size) & suggested sort
│   │   │   ├── menu.ts      # Create modal & Regular (320px) / Narrow (140px) resize handlers
│   │   │   ├── settings.ts  # Character-limit validation endpoints (/internal/settings/*)
│   │   │   └── triggers.ts  # onAppInstall, onCommentCreate
│   │   └── index.ts         # Hono server entrypoint & router mounts
│   └── shared/
│       └── api.ts           # Shared types & ALLOWED_TAGS allowlist
├── devvit.json
├── package.json
├── DEVELOPMENT.md
└── README.md
```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Type-check and lint:**
   ```bash
   npm run test:types
   npm run lint
   ```
3. **Start playtest on your dev subreddit:**
   ```bash
   npm run dev
   ```
4. **Build / Publish:**
   ```bash
   npm run build
   npm run launch
   ```

---

## Configuration (`devvit.json`)

All subreddit settings live under `settings.subreddit` in `devvit.json`:
- `listingMode` — `both`, `seeking_only`, or `offering_only`
- `zones` — optional comma-separated list of areas/hostels
- `enabledTags` — `multiSelect` toggle list restricted to `ALLOWED_TAGS`
- `enforceFormOnly` — boolean to remove non-form top-level comments
- `cardDescription` — inline card description (max 75 chars)
- `cardDetails` — extra details shown on Regular (320px) cards only; hidden on Narrow (140px) (max 300 chars)
- `seekingButtonLabel`, `offeringButtonLabel` — button labels, emoji included (max 28 chars each)
- `cardFooterTip` — bottom tip line (max 45 chars)

All five card text fields validate on save via `validationEndpoint` routes under `/internal/settings/*`; blank/whitespace values fall back to defaults.

**Menu items:**
- Subreddit menu (`createThreadForm`) includes a `postSize` select field (`regular` = 320px, `narrow` = 140px).
- Two post-level mod actions (`location: "post"`, `postFilter: "currentApp"`, `forUserType: "moderator"`) call `/internal/menu/resize-regular` and `/internal/menu/resize-narrow` to resize existing megathreads in place.

---

## Key Implementation Notes

- **Automatic Comment Sorting:** `src/server/routes/forms.ts` calls `post.setSuggestedCommentSort('NEW')` inside a separate `try/catch` right after creating a megathread so new listings appear newest-first by default without risking the post creation flow if Reddit rejects the sort call.
- **Post Height & Resizing:** `src/server/core/post.ts` calls `post.setCustomPostStyles({ heightPixels })` immediately after `reddit.submitCustomPost` to set `320` or `140` pixels, and `src/server/routes/menu.ts` uses the same call to resize existing posts in place. Note that `EntrypointHeight` is a numeric enum (`1` = `REGULAR`, `2` = `TALL`, `3` = `SHORT`) rather than a string union, and `setCustomPostStyles` is still marked Experimental in Devvit.
- **Responsive Card Layout:** `src/client/splash.tsx` switches between Narrow (`140px`) and Regular (`320px`) via CSS height media queries (`[@media(max-height:220px)]`). Narrow hides `cardDetails` and scopes `line-clamp` strictly below `220px` so Regular cards don't truncate unnecessarily. Buttons stay side-by-side (`grid-cols-2`) on both web and mobile.
- **Settings Validation:** Because Devvit string settings don't enforce a live UI `maxLength` cap, `src/server/routes/settings.ts` counts `[...raw.trim()].length` on save so emojis count as 1 character instead of 2 UTF-16 code units.

---

## Screenshots

### Post Card
![Inline post card with Seeking and Offering buttons](https://raw.githubusercontent.com/tihsrrah/accomodation-threads/main/assets/post-card.png)

### Submission Form
![Listing submission form with toggleable policy chips](https://raw.githubusercontent.com/tihsrrah/accomodation-threads/main/assets/form.png)

### Formatted Comments
![Formatted Seeking listing comment](https://raw.githubusercontent.com/tihsrrah/accomodation-threads/main/assets/comment-seeking.png)

![Formatted Offering listing comment](https://raw.githubusercontent.com/tihsrrah/accomodation-threads/main/assets/comment-offering.png)

### Moderator Menu & Post Creation
![Subreddit mod menu showing Create Accommodation Megathread](https://raw.githubusercontent.com/tihsrrah/accomodation-threads/main/assets/settings-menu.png)

![Modal for entering a custom megathread post title](https://raw.githubusercontent.com/tihsrrah/accomodation-threads/main/assets/settings-post.png)