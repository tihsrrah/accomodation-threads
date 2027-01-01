# Accommodation Threads

A Reddit Devvit web application for moderators to create clean and standardized accommodation megathreads for housing, PG/hostel, and flatmate/roommate search as well as offering places for rent, where users submit formatted listings directly under their own accounts.

The posts/threads made through the app reduce the need to use a custom automod script and allow for clean, visually intuitive and dedicated megathreads.

---

## Features

- **Two Listing Modes**
- **Two Card Sizes:** Regular (320px) and Narrow (140px), resizable anytime
- **Structured Listings:** Standardizes locality, property/accommodation type, sharing/room setup, budget/rent, move-in date, and details; posted directly as a comment under the user's own account.
- **Custom Regions/Zones**
- **Preference & Policy Toggles**
- **Top-level comment enforcement**
- **Auto post sort set to New**
### For mods

What you can change in the form (from App settings):
- Listing modes: allow Seeking, Offering, or both.
- Regions/zones: add a comma separated list of areas, neighborhoods, or hostels. These show up as selectable buttons in the form (leave blank if you don't need them).
- Preference and policy tags: enable or disable tags from a fixed list of 11 (`Bachelor-friendly`, `Couple-friendly`, `Queer-friendly`, `Pet-friendly`, `Student-friendly`, `Working Professionals`, `Short-term / Flexible Stay`, `WFH-friendly`, `No Curfew`, `Owner-free`, `Smoke & Alcohol-free`). You can't add custom tags.
- Edit the text on the post card; Badge text, heading, description, Seeking/Offering button labels, and the footer tip.
- Turn on form only enforcement to auto remove top-level comments that weren't posted through the form(thus don't follow the format), no automod rule needed. Replies stay open so people can still discuss under listings.

While making a post:
While making a post:
- Edit your own post title and choose a card size (**Regular (320px)** or **Narrow (140px)**) while creating a megathread from the subreddit menu.
- Resize an existing megathread anytime from the post's mod menu.




### For users

On the megathread, users see a post card with the mod's text and the Seeking and/or Offering buttons (depending on what the sub allows).

Inside the form, they fill in the standardized fields (locality, property/accommodation type, sharing/room setup, budget/rent, move-in date, and a details/contact box). Regions/zones (if mods added them) and Preference and policy tags appear as selectable buttons

How posting works:
1. Open the megathread and click the Seeking or Offering button on the post card.
2. Fill out the form fields, pick a region/zone if shown, and select any tags that fit.
3. Submit it. The listing gets formatted and posted as a regular comment under the user's own Reddit account.
4. Edit the comment anytime later (like adding `[FILLED]`). Replies stay open underneath for questions or follow ups.

- **[Screenshots](https://github.com/tihsrrah/accomodation-threads/blob/main/DEVELOPMENT.md#screenshots)** — UI previews of the post card, form, comments, and mod menu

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

## Quick Setup Guide

1. Install **accomodation-threads** on your subreddit.
2. Go to **Mod Tools → Installed Apps → accomodation-threads** to configure:
   - **Allowed Listing Modes** (Seeking only, Offering only, or Both)
   - **Regions / Zones** (optional, comma-separated)
   - **Visible Preference & Policy Toggles** (multi-select from the curated list)
   - **Enforce Form-Only Top-Level Comments**
   - **Post Card & Button Text**
3. Open the subreddit menu (**•••**) and select **Create Accommodation Megathread** to publish your thread with a custom title and card size (**Regular (320px)** or **Narrow (140px)**). Existing threads can be resized anytime from the post menu.


---

## Permissions & Privacy

- **Post as User:** Used strictly when a user clicks *Post Listing* to publish the formatted comment under their own Reddit account.
- **No external storage or tracking:** All listings live directly as standard Reddit comments so users can edit them anytime (for example, marking a listing `[FILLED]`).

---

## View more

Have a suggestion for a practical, non-discriminatory toggle or ran into an issue? Reach out via Feedback or github.

- **[Screenshots](https://github.com/tihsrrah/accomodation-threads/blob/main/DEVELOPMENT.md#screenshots)** — UI previews of the post card, form, comments, and mod menu
- **[Developer Docs](https://github.com/tihsrrah/accomodation-threads/blob/main/DEVELOPMENT.md)** — Tech stack, project structure, and local setup
- **[Source Code](https://github.com/tihsrrah/accomodation-threads)** — GitHub repository

---
## License

All rights reserved for original `accomodation-threads` code. This repository is
public for transparency only—please do not copy, redistribute, or deploy it
without permission. Original Devvit starter template portions from Reddit Inc.
remain under the BSD-3-Clause license (see `THIRD_PARTY_LICENSES.md`).

---
## Updates

- **v0.1.3:** Replaced the single budget/rent field with structured **Rent / Budget** inputs (optional Min, required Max, and optional note for deposit, extra charges) with numeric formatting and validation.
- **v0.1.2:** Added two card/post sizes; **Regular (320px)** and **Narrow (140px)**. Can be resized after posting from mod menu. Simplified the post card.
