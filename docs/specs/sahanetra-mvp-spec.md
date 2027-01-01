# SahaNetra (MVP) — Product Specification

> **Status:** Draft  
> **Date:** 1 January 2027  
> **Review:** Ready for final review. All previously open items are resolved and written into this document.  
> **Approval:** Not approved for implementation.

> **Brand Identity:** **SahaNetra** (*Sanskrit: Saha = together + Netra = sight/vision*)  
> **Positioning:** *"One shared view for deeper learning."* A lightweight, privacy-first video classroom with consent-gated focus signals. The MVP supports two teachers, each with exactly one student. A call supports four participants: two teachers and two students.

---

## 1. Overview

SahaNetra is a browser classroom for a trusted pilot. Each of two teachers logs in, creates their own meeting, and runs a class with their one student. That pairing stays the class rule. A call supports four participants: two teachers and two students. The call includes video, audio, screen sharing, reactions, and chat. Focus monitoring tells the teacher and admin when a student has left the class tab. Saved summaries record those focus losses for later review.

The product may know that the class tab lost focus, and when. It does not inspect or record which other website, tab, window, or desktop app was opened. Students do not log in.

---

## 2. Roles

The MVP has three roles: teacher, student, and admin.

| Role | Who | What they do |
| :--- | :--- | :--- |
| **Teacher** | One of two teachers. Each teacher has exactly one student. | Logs in with a username and password, enters an alias, starts the class from the landing page, generates the daily meeting code, shares the student join link, uses the class features, hears the focus-loss siren, sees which student lost focus and when, ends the class, and reads saved summaries after class. |
| **Student** | The one student assigned to a teacher. | Joins only through the link that teacher shares, enters a name, acknowledges consent, and uses the class features. Students do not have a landing page and do not log in. |
| **Admin** | A single admin account. | Super user. Reviews teachers, students, meetings, focus-loss details, and all saved summaries. |

Names are visible to everyone in the class: the teacher's alias and each student's entered name.

---

## 3. Join flow

1. The teacher opens the landing page, logs in, enters an alias, and starts the class.
2. The teacher generates a daily meeting code and shares a student join link with that teacher's one student.
3. Students get a different join link from the one the teacher uses. Students do not have a landing page.
4. Role must not live in the URL query string.
5. The student opens the shared join link, enters their name, acknowledges the consent notice, and joins.
6. Teacher and student use the same shared meeting code to join.

### Daily meeting code

- The code is modeled on Google Meet: 9 characters separated by hyphens.
- The teacher generates it.
- The teacher and that teacher's student use the same shared code.
- The code is reusable daily.

### Names

- After login, the teacher enters an alias.
- Each student enters their name on joining.
- Names are visible to everyone.
- There is no special handling for duplicate or empty names.

---

## 4. Features

The class includes:

- video
- audio
- screen sharing
- reactions
- chat

A call supports four participants: two teachers and two students. Class pairing stays one teacher with that teacher's one student.

### Free video minutes used up

If LiveKit free participant minutes are exhausted and video stops, the teacher and the student see a clear, user-friendly error. The message says the free video minutes for the month have been used up, and that service resumes when the monthly allowance resets or after upgrading to a paid plan.

Bhuvan does not want a paid tier. For this proof of concept, the message names the monthly reset as the way service resumes. It mentions an upgrade only as the other way service resumes. The message does not ask anyone to upgrade, and it does not offer a paid plan as the next step.

The message says:

> The free video minutes for this month have been used up. Video resumes when the monthly allowance resets, or after upgrading to a paid plan.

On the frontend, detect the specific LiveKit SDK quota error if that error can be distinguished. If video has stopped and the error cannot be distinguished, show this same friendly message. Do not show the raw LiveKit error text. A failure that is clearly something else, such as a camera permission refusal, keeps its own message.

The error uses shadcn components. Its tone and look follow the logo: forest green and gold.

---

## 5. Focus monitoring

Focus loss means the student left the class tab. This includes:

- switching tabs
- moving to another browser
- opening a new window
- switching to another desktop app

Camera and microphone permission popups, and the screen-share picker, do not count as focus loss.

### 10-second rule

The 10-second rule applies to live status, logs, and the siren.

- For the first 10 seconds after focus loss, the student stays focused. Nothing is logged as away, and the siren does not play.
- After more than 10 seconds unfocused: status becomes away, the focus loss is logged, and the teacher hears the siren.
- If the student returns before 10 seconds, status resets to focused.

### Siren

- The siren is a 10-second emergency-style sound.
- Only the teacher hears it.
- No one can mute it.
- The siren does not play during active screen sharing.
- Tab switches while the student is actively screen sharing do not mark the student away and do not trigger the siren.

### Who sees focus loss

- The teacher and admin see which student lost focus and when.
- Other students do not see that.
- Each saved summary keeps the student name with each focus loss.

---

## 6. Summaries and storage

For each focus loss that meets the 10-second rule, the saved summary records two timestamped events, with the student name:

1. the exact focus-loss time
2. the exact siren time

Summaries are saved permanently in S3 or equivalent object storage. Storage is read-only, and this choice is the cheapest and fastest option for that need.

- After class, the teacher can read saved summaries. The teacher cannot delete or edit them.
- Admin can review all saved summaries.

---

## 7. Admin

Admin is a super user.

- There is a single admin account, with a username and a strong password.
- The password requires a minimum length and mixed characters. The exact minimum length is not specified.
- There is no multi-admin, SSO, or OAuth.
- Admin sees focus-loss details.
- The admin UI shows timestamps in the browser's local time zone.
- Admin has no End Class button.

---

## 8. Login

Teacher login is required.

- Each of the two teachers logs in with a username and password provided by Bhuvan.
- After login, the teacher enters a display name.
- Each teacher logs in and creates their own meeting.
- Students do not log in.
- Admin login is the single admin account described above.

---

## 9. End class

- Only the teacher has End Class.
- End Class ends the class for everyone.
- If a student closes the browser, only that student's session ends.
- If the teacher accidentally closes the browser, the class does not end. The teacher can rejoin from the landing page and resume.
- Admin has no End Class button.

---

## 10. Time format

- Every log and summary stores IST timestamps and Europe/London timestamps.
- The UI shows timestamps in the viewer's browser time zone:
  - the teacher sees IST
  - UK students see London
  - admin sees the admin browser's time zone

---

## 11. Consent

Consent text lives in [`docs/specs/consent.md`](/cursor/stores/self/docs/specs/consent.md). The spec links to that file.

Consent covers:

- video, audio, screen sharing, reactions, and chat
- name visibility
- focus monitoring with timestamps
- a siren on focus loss, except during screen sharing, and that the siren waits 10 seconds
- no recording of browsing history, other tabs, screenshots, or the call
- a saved summary for admin review

The student must acknowledge consent before joining.

---

## 12. Technology stack

- Frontend: React.
- Backend: Node.js.
- Video: LiveKit Cloud, on the free Build plan. LiveKit is the chosen video backend. The pilot does not use Zoom or Amazon Chime for the call.
- Cloud: AWS.
- Deployment: Terraform, as infrastructure as code. Terraform owns the entire AWS infrastructure definition, including the Amplify app itself.
- Terraform provisions and manages the Amplify app, the ECS backend, the S3 bucket for summaries, IAM roles, and all other AWS resources. Terraform manages where and how the application is deployed. There is no manual Amplify console setup.
- The GitHub repository holds the application code. The repository has not been created yet.

---

## 13. Hosting

Bhuvan's hosting decision: the frontend stays on AWS Amplify. The Node.js backend runs on ECS. The domain name and Route 53 are parked for now. HTTPS stays on the Amplify URL until a domain is chosen. Terraform ownership can stay.

Terraform owns the entire AWS infrastructure definition, including the Amplify app, the ECS backend, the S3 bucket for summaries, IAM roles, and all other AWS resources. Terraform provisions and manages those resources and where and how the application is deployed. The GitHub repository holds the application code. There is no manual Amplify console setup. Domain purchase and Route 53 are deferred.

ECS is the chosen backend hosting path. The Node.js API does not run as Amplify functions and does not run on Lambda.

ECS sizing guidance targets four concurrent participants, with CPU and memory headroom for four streams plus screen share. Any CPU or memory number in the hosting notes is guidance, not a purchase. Nothing was bought.

- The repository has not been created yet.
- No domain has been chosen. `sahanetra.com` has not been purchased. Route 53 is deferred.

Pilot cost, while the domain and Route 53 are deferred:

| Item | Cost |
| :--- | :--- |
| Amplify frontend and certificate | about $0 for the pilot |
| ECS backend | always-on. Sizing guidance for four concurrent participants is in [`docs/hosting/hosting-and-cost.md`](/cursor/stores/self/docs/hosting/hosting-and-cost.md). CPU and memory numbers there are guidance, not a purchase |
| DNS | deferred; about $0.50/month if Route 53 is used later |
| Domain | deferred; about $16/year for a `.com` on Route 53 if that domain is chosen later |
| LiveKit video | $0 while the month stays inside the free Build allowance |

Bhuvan's video decision, recorded 1 January 2027: the pilot uses LiveKit. Zoom and Amazon Chime are not the video backend.

The free tier limit is **5,000 participant minutes per month**. The pilot targets four participants: two teachers and two students. Bhuvan does not want a paid tier. The proof of concept runs within the free allowance. If volume grows past that allowance, the choice is revisited.

On the free Build plan, that allowance is a hard cap. After it is used up, new requests fail. The free tier does not start billing for the extra use. Details are in [`docs/video/video-cost-four.md`](/cursor/stores/self/docs/video/video-cost-four.md).

---

## 14. UI and design

The React frontend uses this UI stack:

- **shadcn/ui** for the dashboard and general UI. MIT license. Copy-paste React components the project owns in the repository.
- **LiveKit React components** for the video call screen: video tiles and controls. The call supports four participants: two teachers and two students. LiveKit is the chosen video backend.
- **Tremor** for logs and summary charts.

The app supports dark mode and light mode, built on the shadcn base, which has built-in dark mode via Tailwind. Users can toggle themes. The default follows the system preference.

Color and type follow the current logo: forest green, gold, a cream background, a bold rounded sans wordmark, and a lighter italic tagline. Light mode uses the cream background. Dark mode uses the forest green from the logo palette as the background, not black, and keeps the same green and gold accents. The free-minutes error in section 4 uses shadcn components and the same forest green and gold. Details are in [`docs/design/sahanetra-design.md`](/cursor/stores/self/docs/design/sahanetra-design.md). The logo file is [`docs/design/media/sahanetra-logo.jpg`](/cursor/stores/self/docs/design/media/sahanetra-logo.jpg).

Ant Design and Material UI are not part of the stack.

---

## 15. Decided MVP choices

These eight items are decided. They follow the rules already written above and do not reopen them.

### Host access

**Decided.** The teacher signs in with the provided username and password, then sets a session alias. Students never use the teacher landing page. Admin uses the single admin username and password. No Google sign-in.

### Room URLs

**Decided.** The teacher shares one student join URL. The daily meeting code is 9 characters in three groups of three, Meet style. The URL carries the join token, not a role in the query string.

### In-call chat

**Decided.** Text chat is available to teacher and student during the class. Chat is not recorded. Messages are not stored after the class ends.

### Focus state machine

**Decided.** The states are focused, then away. Away starts when the class tab loses focus. After more than 10 seconds away, the student is out of focus. Returning to the tab resets to focused. Screen-share tab switches and permission or picker dialogs are not focus loss.

### Focus message contract

**Decided.** The student client reports focus and away with timestamps. The backend records the student, the state, and the time. The teacher sees which student is out of focus. After more than 10 seconds, the teacher hears the 10-second siren. The siren cannot be muted.

### Session end

**Decided.** Only the teacher End Class ends the class for everyone. A student closing the browser ends only that student session. A teacher who closes the browser can resume from the landing page. Admin has no End Class button.

### Consent

**Decided.** Before join, the student must acknowledge the consent notice. The class is not recorded. The siren waits 10 seconds. Focus monitoring is disclosed.

### Pilot metrics

**Decided.** Count focus-loss events longer than 10 seconds, siren plays, class duration, and whether the class ended by teacher End Class. Do not count screen-share switches or permission dialogs as focus loss. Store these in the meeting summary.
