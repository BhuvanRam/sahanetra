# Video service choice for the SahaNetra pilot

**Status:** Bhuvan chose LiveKit on 1 January 2027. The product spec records that choice. Nothing was bought or deployed. This note is the earlier comparison.  
**Date:** 1 January 2027  
**Spec context:** Draft at `/cursor/stores/self/docs/specs/sahanetra-mvp-spec.md`. Two teachers, each with one student. A call supports four participants. The class uses video, audio, screen sharing, reactions, and chat. The frontend is React on AWS Amplify. The Node.js backend runs on ECS. Earlier cost figures are in `/cursor/stores/self/docs/video/video-cost-four.md`.

Prices are public list prices in US dollars, before tax, checked on 1 January 2027. Confirm the live pages before paying.

## Decision

Bhuvan chose **LiveKit** as the video backend. Zoom and Amazon Chime are not the video backend. The pilot targets four participants: two teachers and two students. The free tier limit is **5,000 participant minutes per month**. Bhuvan does not want a paid tier. The proof of concept runs within the free allowance. If volume grows, the choice is revisited. The billing answer for when that allowance runs out is in `/cursor/stores/self/docs/video/video-cost-four.md`.

## Recommendation

Standardize the pilot on **LiveKit Cloud, Build plan**.

LiveKit can carry this pilot’s calls, the media bill for the planned class volume is **$0**, and the React call screen already named in the spec is LiveKit’s own component set. The site and the Node.js API stay on AWS. LiveKit carries only the live call.

Amazon Chime SDK is the fallback if the owner later requires the call itself to run inside the AWS account. Zoom Video SDK can also run the pilot. It is the weaker fit for this volume: paid usage starts after 20 credits, the session rate is higher than Chime, and the call would sit outside AWS.

## Can Zoom Video SDK support this pilot?

Yes. Zoom Video SDK can run a two-teacher pilot in which each teacher meets one student, and it can also carry a call of four people.

A Video SDK session is created when the first person joins. Zoom’s docs say sessions can run concurrently without a published session-count limit, and that a session can hold far more than four people. Each teacher’s class can be its own session. The Node.js backend on ECS would mint a short-lived Video SDK token. The Zoom secret stays on the server.

The class features are available:

- Video and audio are core session features.
- Screen sharing is a documented web feature.
- In-session chat is a documented web feature.
- Reactions can be sent in the session. The web SDK has a reactions client, and the command channel is documented for live reactions. The current React UI Toolkit docs list chat and screen share controls. They do not list a reactions control, so the reaction buttons would be built in the app.

Zoom Video SDK sessions are separate from Zoom Meetings. People join from the SahaNetra pages. They do not join through the Zoom Meetings app.

## Current Zoom pricing, compared with the earlier finding

The earlier finding still holds: a new Zoom Build Platform account starts with **20 free credits**, and after that Video SDK usage is billed by **participant-minutes**. Zoom calls these session minutes. Two people in a 30-minute class use 60 session minutes. Partial minutes round up.

What the live pages add:

| Item | Current public figure |
| --- | --- |
| Free start | 20 credits. The developer buy page labels this “Try 20 credits” and “Want a free trial?” Platform Studio says no credit card is required to start, and that production use needs a paid plan. |
| Session rate | **$0.0035 per Video SDK session minute** |
| Credit value | 100 credits equal **$100**. The rate card’s example says 28,571 session minutes consume 100 credits. |
| Pay as you go | **$0 upfront**, billed monthly. Usage draws credits at the rate above. |
| 500-credit plan | **$450 per month**, billed monthly. The pricing page says this plan has greater savings. |
| Above 500 credits | Contact sales |
| Account | A new Build Platform account is required, including for people who already have a Zoom account. |

One sentence on the Video SDK marketing page says “20 credits per month at no charge.” The buy page and Platform Studio describe the 20 credits as a free trial. Treat the 20 credits as a starting allowance, and confirm in the account whether they renew. The older allowance of 10,000 free minutes a month is not the current offer.

At **$0.0035**, 20 credits cover about **5,714** session minutes. That is enough for the class volumes below, before testing. It is a small starting balance.

Same class assumptions as the earlier cost note: a class is 30 minutes with the teacher and that teacher’s one student, so one class is 60 participant-minutes. No recording.

| Volume | Participant-minutes | Zoom at $0.0035 | Amazon Chime SDK at $0.0017 | LiveKit Cloud Build |
| --- | --- | --- | --- | --- |
| One 30-minute class, teacher and student | 60 | **$0.21** | **$0.10** | **$0** |
| A few classes a week, both teachers | 1,440 | **$5.04** | **about $2.45** | **$0** |
| One class each weekday, both teachers | 2,400 | **$8.40** | **about $4.08** | **$0** |
| Daily 30-minute classes all month, both teachers | 3,600 | **$12.60** | **about $6.12** | **$0** |

If a class used all four allowed participants for 30 minutes, that class would be 120 participant-minutes: **$0.42** on Zoom, **$0.20** on Chime, and still **$0** on LiveKit Build while the month stays inside 5,000 minutes.

Chime figures are the earlier note’s standard-call math, rechecked against the Chime pricing page on the same day. LiveKit Build includes **5,000** WebRTC participant-minutes and **100** concurrent connections. Both teachers teaching at once is 4 connections. The free allowance is a hard cap and resets on the first day of each calendar month.

On pay as you go, a pilot month of Zoom usage is a few dollars after the 20 credits. The 500-credit plan at $450 a month is far above this pilot’s use. Chime bills from the first attendee-minute. LiveKit Build stays $0 until the 5,000-minute cap.

## React components

Zoom Video SDK is usable from React, and it also offers React UI. The core web SDK is the lower-level API: join a session, attach video, start a share, send chat. On top of that, Zoom publishes:

- **Video SDK UI Toolkit 2.0**, a set of React components. App mode draws a full session screen. Component mode exposes pieces such as the toolbar, participant view, chat, and screen share. The current quickstart uses React 19.
- A **React library** of hooks and video players for session state, audio, video, and screen share.

LiveKit and Amazon Chime also publish React kits. LiveKit’s React components include the room, video tiles, layouts, and chat. Amazon Chime SDK Components for React include the video grid, controls, and content share. The spec’s call screen already names LiveKit React components, with the Chime React kit as a pattern reference.

For this pilot, Zoom is lower-level only if the app uses the core SDK directly. The toolkit raises the React level. LiveKit’s React components are the closer match to the call screen already written into the spec.

## Trade-offs

**Zoom Video SDK.** The call quality stack is mature, and the pilot size is well inside the session limits. The cost of the 20 free credits is real, then usage is billed. The per-minute rate is about twice the Chime standard rate. The account is a separate Zoom Build Platform account. Media runs on Zoom, while the site, API, and summaries stay on AWS. Bhuvan has named Zoom as an option, and it can do the job. It adds a vendor and a bill that LiveKit Build avoids at this volume.

**LiveKit Cloud Build.** The planned class volume fits in the free 5,000 minutes, and 4 people connected at once is far under the 100-connection limit. React components cover tiles, controls, and chat. Screen share is a normal published track. Reactions can travel as room data. The backend mints a join token, the same way it would mint a Zoom token. The limits are the hard free cap, community support on Build, and media outside AWS. Heavy testing on top of classes can use the minutes up. The next plan, Ship, starts at $50 a month and is more than this pilot needs. The app itself stays on AWS Amplify and ECS, which is the hosting Bhuvan already chose.

**Amazon Chime SDK.** This is the AWS-native call service, which matches Bhuvan’s AWS familiarity and the AWS host. A standard call is **$0.0017** per attendee-minute, with no monthly free minute allowance. The earlier note’s pilot months are a few dollars. React components exist. A new AWS Free-plan account cannot use Chime SDK until advanced AWS features are turned on. In-call chat can use meeting data messages. Chime SDK messaging, if used for chat, is billed separately. Chime is the right fallback when the requirement is one AWS account for hosting and media. It is not the lowest media bill for this pilot.

Hosting on AWS does not require the call vendor to be AWS. Amplify serves the React site. ECS runs login, token minting, and summary reads. Any of the three services can receive that token from the Node.js API.

## Why LiveKit, for this pilot

The pilot is small, short, and React-based. LiveKit Build covers the minutes at $0, the concurrent four-person case, and the call UI already named in the spec. Zoom can run the same classes, and the earlier 20-credit finding is still the right starting point, now with a confirmed **$0.0035** session-minute rate and a pay-as-you-go plan. Chime keeps the call in AWS for a few dollars a month. For a trusted pilot whose hosting is already AWS and whose media volume fits the free LiveKit allowance, LiveKit Cloud Build is the service to standardize on.

Before the first real class, run one short call on the teachers’ and students’ own networks, including screen share. The free LiveKit allowance should be watched during testing, because it does not roll over and new joins fail after the cap.

## Sources

Checked 1 January 2027.

- [Video SDK from Zoom](https://www.zoom.com/en/video-sdk/) — 20 free credits, session-minute measurement, screen sharing, chat, and the marketing line about 20 credits per month.
- [Zoom developer pricing](https://zoom.us/pricing/developer) — pay as you go, $0 upfront, billed monthly, new account required, and the credit-rate card. The opened rate card lists Video SDK Sessions at **$0.0035/min**, and 28,571 session minutes as 100 credits, equivalent to $100.
- [Zoom Build Platform buy page](https://zoom.us/opc/buy/config?plan=zsdkuc&from=zsdkuc&period=monthly) — Pay as you go at $0.00 upfront, 500 credits at $450.00 per month, and Try 20 credits.
- [Zoom Video SDK docs](https://developers.zoom.us/docs/video-sdk/) and [web get started](https://developers.zoom.us/docs/video-sdk/web/get-started/) — session model, chat, screen share, UI Toolkit, and React.
- [UI Toolkit 2.0](https://developers.zoom.us/docs/video-sdk/web/ui-toolkit/2-0-ui-toolkit/) — React components, App mode and Component mode.
- [Platform Studio](https://developers.zoom.us/docs/build/platform-studio/) — trial, no credit card to start, paid plan for production, credits shared across Build Platform products.
- [Build Platform billing](https://developers.zoom.us/docs/build/billing/) — free plan, then upgrade.
- [Build Platform terms](https://www.zoom.com/en/trust/video-sdk-terms/) — updated 23 October 2026; session minutes and free-trial usage.
- [Zoom web chat](https://developers.zoom.us/docs/video-sdk/web/chat/), [screen share](https://developers.zoom.us/docs/video-sdk/web/share/), and [command channel](https://developers.zoom.us/docs/video-sdk/web/command-channel/).
- [LiveKit pricing](https://livekit.io/pricing) — Build $0/month, 5,000 WebRTC minutes, 100 concurrent connections.
- [LiveKit quotas](https://docs.livekit.io/deploy/admin/quotas-and-limits/) — Build allowance is a hard cap and resets on the first of each calendar month.
- [LiveKit React components](https://docs.livekit.io/reference/components/react/), [screen share](https://docs.livekit.io/transport/media/screenshare/), and [chat](https://docs.livekit.io/reference/components/react/component/chat/).
- [Amazon Chime SDK pricing](https://aws.amazon.com/chime/chime-sdk/pricing/) — $0.0017 per attendee-minute for a standard call.
- [Amazon Chime SDK meetings](https://docs.aws.amazon.com/chime-sdk/latest/dg/meetings-sdk.html) — audio, video, content share, and data messages.
- [Amazon Chime SDK React components](https://github.com/aws/amazon-chime-sdk-component-library-react) and [AWS resources](https://aws.amazon.com/chime/chime-sdk/resources/).
- [AWS services unavailable on the new Free plan](https://docs.aws.amazon.com/accounts/latest/reference/supported-services-sign-up-new.html) — Amazon Chime SDK is listed until advanced features are activated.
