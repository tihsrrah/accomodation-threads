# Accommodation Threads

A Reddit Devvit web application for moderators to create clean and standardized accommodation megathreads for housing, PG/hostel, and flatmate/roommate search as well as offering places for rent, where users submit formatted listings directly under their own accounts.

The posts/threads made through the app reduce the need to use a custom automod script and allow for clean, visually intuitive and dedicated megathreads.

---

## Features

- **Two Listing Modes (or Both):** Configure subreddits for *Seeking*, *Offering*, or *Both*.
- **Structured Listings:** Standardizes locality, property/accommodation type, sharing/room setup, budget/rent, move-in date, and details—published directly as a comment under the user's own account.
- **Custom Regions / Zones:** Optional comma-separated list of areas, neighborhoods, or hostels displayed as selectable chips.
- **Curated Preference & Policy Toggles:** Enable or disable from 11 locked tags (`Bachelor-friendly`, `Couple-friendly`, `Queer-friendly`, `Pet-friendly`, `Student-friendly`, `Working Professionals`, `Short-term / Flexible Stay`, `WFH-friendly`, `No Curfew`, `Owner-free`, `Smoke & Alcohol-free`).
- **Customizable Post Card:** Moderators can edit the text of badge, heading, description, button labels, and footer tip directly from Mod Tools.
- **Form-Only Enforcement (Optional):** Automatically removes top-level comments on megathreads that were not submitted through the form, while leaving replies open for discussion.

> **Disclaimer: Non-Discrimination Policy**
>
> ## Fair & Inclusive Listings
>
> This app is not designed to promote existing discriminatory practices in housing/accommodation listings and search. This includes, but is not limited to Race, Religion, Caste, Region, Food or dietary habits etc.
>
> While it can in no way prevent users from denying a request when directly contacted, this app is not going promote these practices through its preference or policy toggles.
>
> Subreddit moderators can choose which toggles to show out of the determined list, but cannot add custom tags for this reason.  (If you feel a practical, inclusive tag is missing, feel free to suggest it)
>
> Subreddit moderators are expected to review and act on any discriminatory criteria written inside free-text fields (such as the details and contact section) in line with their community rules and Reddit's Content Policy.
---

## Tech Stack

* **Platform:** Reddit Devvit Web (`devvit.json`, `config-file.v1.json`)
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
│   │       ├── forms.ts     # Create megathread modal handler
│   │       ├── menu.ts      # Moderator menu item handler
│   │       └── triggers.ts  # onAppInstall, onCommentCreate
│   └── shared/
│       └── api.ts           # Shared types & ALLOWED_TAGS allowlist
├── devvit.json
├── package.json
└── README.md
```

---

## Quick Setup Guide

1. Install **accomodation-threads** on your subreddit.
2. Go to **Mod Tools → Installed Apps → accomodation-threads** to configure:
   - **Allowed Listing Modes** (`both`, `seeking_only`, `offering_only`)
   - **Regions / Zones** (optional, comma-separated)
   - **Visible Preference & Policy Toggles** (multi-select from the curated list)
   - **Enforce Form-Only Top-Level Comments**
   - **Post Card & Button Text**
3. Open the subreddit menu (**•••**) and select **Create Accommodation Megathread** to publish your thread with a custom title.
4. Pin the post and recommend users sort comments by **New**.

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Type-check:**
   ```bash
   npm run test:types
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

## Permissions & Privacy

- **Post as User (`SUBMIT_COMMENT`):** Used strictly when a user clicks *Post Listing* to publish the formatted comment under their own Reddit account.
- **No external storage or tracking:** All listings live directly as standard Reddit comments so users can edit them anytime (for example, marking a listing `[FILLED]`).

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

---

## Feedback & Tag Suggestions

If you have suggestions for a practical, non-discriminatory toggle or run into any issues, feel free to open an issue on [GitHub](https://github.com/tihsrrah/accomodation-threads/issues).