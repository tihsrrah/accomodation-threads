# Accommodation Threads

A Reddit Devvit app that lets moderators create clean, standardized megathreads for housing, PG/hostel, and flatmate/roommate searches as well as rental listings. Users submit formatted listings directly as comments under their own accounts—reducing the need for custom AutoMod scripts.

---

## Features

- **Two Listing Modes (or Both):** Configure subreddits for *Seeking*, *Offering*, or *Both*.
- **Structured Listings:** Standardizes locality, property/accommodation type, sharing/room setup, budget/rent, move-in date, and details—posted directly as a comment under the user's own account.
- **Custom Regions / Zones:** Optional comma-separated list of areas, neighborhoods, or hostels displayed as selectable chips.
- **Curated Preference & Policy Toggles:** Enable or disable from 11 locked tags (`Bachelor-friendly`, `Couple-friendly`, `Queer-friendly`, `Pet-friendly`, `Student-friendly`, `Working Professionals`, `Short-term / Flexible Stay`, `WFH-friendly`, `No Curfew`, `Owner-free`, `Smoke & Alcohol-free`).
- **Customizable Post Card:** Edit the badge, heading, description, button labels, and footer tip directly from Mod Tools.
- **Form-Only Enforcement (Optional):** Automatically removes top-level comments on megathreads that were not submitted through the form, while leaving replies open for discussion.

> **Disclaimer: Non-Discrimination Policy — Fair & Inclusive Listings**
>
> This app is not designed to promote existing discriminatory practices in housing/accommodation listings and search. This includes, but is not limited to, race, religion, caste, region, food or dietary habits, etc.
>
> While it cannot prevent users from denying a request when directly contacted, this app is not going to promote these practices through its preference or policy toggles.
>
> Subreddit moderators can choose which toggles to show from the predefined list, but cannot add custom tags for this reason. (If you feel a practical, inclusive tag is missing, feel free to suggest it.)
>
> Subreddit moderators are expected to review and act on any discriminatory criteria written inside free-text fields (such as the details and contact section) in line with their community rules and Reddit's Content Policy.

---

## Quick Setup Guide

1. Install **accomodation-threads** on your subreddit.
2. Go to **Mod Tools → Installed Apps → accomodation-threads** to configure:
   - **Allowed Listing Modes** (Seeking only, Offering only, or Both)
   - **Regions / Zones** (optional, comma-separated)
   - **Visible Preference & Policy Toggles** (multi-select from the curated list)
   - **Enforce Form-Only Top-Level Comments**
   - **Post Card & Button Text**
3. Open the subreddit menu (**•••**) and select **Create Accommodation Megathread** to publish your thread with a custom title.
4. Pin the post and recommend users sort comments by **New**.

---

## Permissions & Privacy

- **Post as User:** Used strictly when a user clicks *Post Listing* to publish the formatted comment under their own Reddit account.
- **No external storage or tracking:** All listings live directly as standard Reddit comments so users can edit them anytime (for example, marking a listing `[FILLED]`).

---

## View more

Have a suggestion for a practical, non-discriminatory toggle or ran into an issue? Reach out via GitHub below.

- **[Screenshots](https://github.com/tihsrrah/accomodation-threads/blob/main/DEVELOPMENT.md#screenshots)** — UI previews of the post card, form, comments, and mod menu
- **[Developer Docs](https://github.com/tihsrrah/accomodation-threads/blob/main/DEVELOPMENT.md)** — Tech stack, project structure, and local setup
- **[Source Code](https://github.com/tihsrrah/accomodation-threads)** — GitHub repository
