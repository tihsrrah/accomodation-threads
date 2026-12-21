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
│   │   ├── splash.tsx       # Inline post card entrypoint
│   │   └── game.tsx         # Expanded listing submission form
│   ├── server/
│   │   └── routes/
│   │       ├── api.ts       # GET /api/config, POST /api/submit-listing
│   │       ├── forms.ts     # Create megathread modal handler & suggested sort
│   │       ├── menu.ts      # Moderator menu item handler
│   │       └── triggers.ts  # onAppInstall, onCommentCreate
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
- `cardBadge`, `cardTitle`, `cardDescription`, `seekingButtonLabel`, `offeringButtonLabel`, `cardFooterTip` — inline card copy

---

## Key Implementation Notes

- **Automatic Comment Sorting:** `src/server/routes/forms.ts` calls `post.setSuggestedCommentSort('NEW')` inside a separate `try/catch` right after creating a megathread so new listings appear newest-first by default without risking the post creation flow if Reddit rejects the sort call.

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