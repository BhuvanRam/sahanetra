# SahaNetra design

**Status:** Design notes. Logo choice recorded. LiveKit is the chosen video backend. The free-minutes error is recorded below and in the product spec.  
**Date:** 1 January 2027  
**Product spec:** `/cursor/stores/self/docs/specs/sahanetra-mvp-spec.md`  
**Current logo:** `/cursor/stores/self/docs/design/media/sahanetra-logo.jpg`

SahaNetra means *together* (Saha) plus *sight or vision* (Netra). The positioning line is “One shared view for deeper learning.” These logo notes and UI decisions follow that name. None of the marks copy an existing brand.

Bhuvan chose the current logo for now. Earlier concepts stay below as the options that were considered.

---

## Current logo

Bhuvan chose this lockup for now. The image is the file named above.

What is visible:

- A circular forest-green mark with a gold rim.
- A cream and gold **SN** monogram inside the circle, with a small eye.
- The wordmark **Saha** in forest green and **Netra** in gold.
- The tagline **One shared view for deeper learning**.

The website colors and fonts should match this logo: forest green, gold, a cream background, and a bold rounded sans for the wordmark, with the tagline in a lighter italic. Light mode uses the cream background. Dark mode uses the forest green from the logo palette as the background, not black, and keeps the same green and gold accents.

Exact hex values are not recorded here. They should be sampled from the logo file and labeled as sampled before they are written into the design or the site theme.

---

## Logo concepts

These were the three earlier directions. The current choice is the lockup in **Current logo**, which follows the monogram direction.

### 1. The shared gaze

A compact icon sits beside the word **SahaNetra**.

- **Mark:** Two eye shapes face each other, joined by a short bridge. The pair reads as a shared look between teacher and student, held together.
- **Color:** Deep indigo and warm amber.
- **Type:** Clean modern sans. **Saha** is indigo. **Netra** is amber.
- **Lockup:** Icon on the left, full word on one line.

### 2. The stacked mark

An open book and a screen are combined into one mark.

- **Mark:** An open book forms the top of a screen. Two dots sit above it, one for the teacher and one for the student.
- **Word:** Stacked, **Saha** on the first line and **Netra** on the second.
- **Color:** Teal and off-white.
- **Type:** Rounded geometric sans.

### 3. The monogram

A circle mark works on its own as a favicon and beside the full word as the logo.

- **Mark:** A circle. Inside it, an **S** and an **N** form a bridge, with a small eye in the gap.
- **Word:** **SahaNetra** sits beside the circle on one line, with tightened letter spacing.
- **Color:** Forest green and soft gold.
- **Use:** Favicon from the circle alone; full logo from the circle plus the word.

---

## UI decisions

The React frontend uses this UI stack.

| Surface | Library | Role |
| :--- | :--- | :--- |
| Dashboard and general UI | **shadcn/ui** | Login, landing, admin, summaries shell, forms, and other app chrome. |
| Call screen | **LiveKit React components** | Video tiles and call controls during class. The call supports four participants: two teachers and two students. LiveKit is the chosen video backend. |
| Logs and summary charts | **Tremor** | Focus logs and saved-summary charts. |

Theme:

- Dark mode and light mode, with a toggle.
- The default follows the system preference.
- Colors and type follow the current logo, as recorded above.
- Dark mode background is the forest green from the logo palette, not black.

The call screen supports four participants: two teachers and two students. Class pairing stays one teacher with that teacher's one student.

Bhuvan chose LiveKit as the video backend on 1 January 2027. The call UI uses LiveKit React components. Zoom and Amazon Chime are not the video backend. The free tier is **5,000 participant minutes per month**. Bhuvan does not want a paid tier. The proof of concept stays inside that free allowance, and the choice is revisited if volume grows.

### Free video minutes used up

If LiveKit free participant minutes are exhausted and video stops, show a clear, user-friendly error to the teacher and the student.

The message says the free video minutes for the month have been used up, and that service resumes when the monthly allowance resets or after upgrading to a paid plan. Bhuvan does not want a paid tier, so the message names the monthly reset as the way service resumes for this proof of concept. It mentions an upgrade only as the other way service resumes. It does not ask anyone to upgrade.

Use this message:

> The free video minutes for this month have been used up. Video resumes when the monthly allowance resets, or after upgrading to a paid plan.

On the frontend, detect the specific LiveKit SDK quota error if that error can be distinguished. If video has stopped and the error cannot be distinguished, show this same friendly message. Do not show the raw LiveKit error text. A failure that is clearly something else, such as a camera permission refusal, keeps its own message.

Tone and look: forest green and gold, on the shadcn components used for the rest of the app. The error is a shadcn alert or dialog, readable in light mode and dark mode. It is not a raw browser error and not a red system toast that ignores the logo colors.

**Ant Design** and **Material UI** are not in the stack.
