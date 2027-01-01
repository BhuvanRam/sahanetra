# Four-person pilot video cost

**Status:** Bhuvan chose LiveKit on 1 January 2027. This note records that choice and the free-tier billing check. Nothing was bought, deployed, or signed up for.  
**Date:** 1 January 2027  
**Pilot size used here:** four participants in the call — two teachers and two students. Each class lasts **30 minutes**.

## Decision

Bhuvan chose **LiveKit** as the video backend. The pilot does not use Zoom or Amazon Chime.

The pilot targets four participants: two teachers and two students. The free tier limit is **5,000 participant minutes per month**. Bhuvan does not want a paid tier. The proof of concept runs within the free allowance. If volume grows past that allowance, the choice is revisited.

The comparison below is the research that led to this choice. LiveKit Cloud Build stays the plan for the proof of concept.

Prices are public list prices in US dollars, before tax. Confirm the live pages before paying.

## Answer

**LiveKit Cloud Build is the cheapest option for this four-person size: the media bill is $0 while the month stays inside 5,000 participant-minutes.**

One 30-minute class with four people is **120 participant-minutes**.

| Service | Rate used | One four-person class | Typical month |
| --- | --- | --- | --- |
| LiveKit Cloud Build | $0/month, **5,000** WebRTC participant-minutes included | **$0** | **$0** |
| Amazon Chime SDK, standard call | **$0.0017** per attendee-minute | **$0.204** | **$2.448** |
| Zoom Video SDK | **$0.0035** per session minute | **$0.42** | **$5.04** |

Zoom’s live rate is publicly readable. The developer pricing page loads the rate card from `https://zoom.us/pricing/universal_credit/rate`. On 1 January 2027 that card listed **Video SDK Sessions** at **0.35 cents per minute**, which is **$0.0035**. The same card says **100 credits** equal **$100** and cover **28,571** Video SDK session minutes.

## Volume assumption

Typical pilot volume used here: **3 four-person classes a week**, for **4 weeks**, which is **12 classes** and **1,440 participant-minutes** a month.

That volume fits inside LiveKit Build’s **5,000** minutes, with **3,560** minutes left. Four people connected at once is under Build’s **100** concurrent connections.

The Build allowance is a hard cap. After it is used up, new connections fail. It resets on the first day of each calendar month and does not roll over. Build also includes **50 GB** of downstream data transfer. Heavy testing on top of classes can use the minutes up.

No recordings. Phone dial-in, live streaming, and media capture stay out of this estimate.

## When the free allowance runs out

Checked 1 January 2027 on official LiveKit pages. No account was created.

On the free Build plan, using up the included minutes or free credits **hard-stops** that use. It does not start billing. LiveKit’s quotas page says the included allowance is a hard cap, and that after it is exceeded, new requests fail rather than incur overage charges. The same page says this for every metered Build allowance, including **5,000** WebRTC participant minutes and the **$2.50** inference credits. Allowances reset on the first day of each calendar month and do not roll over. Build limits are fixed. Raising them means upgrading the plan.

The official pages checked do not say that exhausting the free allowance prompts for a credit card, and they do not say that LiveKit charges a card automatically at that point. The pricing page lists **5,000** WebRTC minutes included on Build and lists no Build overage rate. Ship and Scale list rates after their included minutes. The billing page says an invoice is issued at the end of the month from resource use and the selected plan, and that no invoice is issued when nothing is due. The administration overview says payment methods are managed on the billing page. None of those pages describe a card prompt when the free minutes run out.

Two official pages sit beside that hard-stop rule. They are not a statement that the free plan bills overage:

- The Projects API says that if the user signs in only by email link and has never created a project, LiveKit Cloud can ask them to check a card on the dashboard before the first free project. That is a card check before project creation. Those docs do not say the check charges the card, and they do not say the card is kept for later billing.
- The Terms of Service for Build, Ship, and Scale say that if usage exceeds the selected plan’s limits, the excess is charged at the pricing-page rates and billed monthly in arrears. Those terms do not describe a credit-card prompt. The pricing page lists overage rates for Ship and Scale, and lists none for Build. The quotas documentation is the page that says Build use stops instead of incurring overage.

Plain answer: stay on the free Build plan, and the free tier hard-stops new use when the allowance is gone. Official docs do not describe an automatic charge, and they do not describe a credit-card prompt, when that happens. The terms still contain a general excess-usage charge sentence. Confirm the live pages again before any account is created.

## How the minutes are counted

All three services bill connected time for each person.

- Zoom calls the unit a session minute. Four people in a 30-minute class use **120** session minutes. Partial minutes round up.
- LiveKit counts WebRTC participant-minutes the same way for this estimate: **120** minutes.
- Amazon Chime bills **$0.0017** per attendee-minute for a standard session. Audio, video, and screen share share that one rate. Billing is in 6-second steps, with a 6-second minimum. A full 30-minute class is an exact minute count. There is no monthly free allowance of attendee-minutes.

Chime math: 120 × $0.0017 = $0.204 per class. 1,440 × $0.0017 = $2.448 per month.  
Zoom math: 120 × $0.0035 = $0.42 per class. 1,440 × $0.0035 = $5.04 per month.

A new Zoom Build Platform account starts with **20 free credits**. At $0.0035, those credits cover about **5,714** session minutes, which is enough for this typical month if the credits are unused. After that, usage is billed at the rate above. One marketing line says the 20 credits renew each month; the buy flow and Platform Studio describe them as a free trial. Treat them as a starting allowance, and confirm in the account whether they renew.

The Chime standard rate is **$0.0017** in US East (N. Virginia), EU (London), and Asia Pacific (Mumbai) on the AWS price list published **11 September 2026, 13:44 Europe/London**.

## Facts retained from the earlier two-person and Chime note

The earlier cost note used two-person classes. Those figures stay here so they are not lost. The four-person figures above remain the current pilot size.

Short two-person class: **30 minutes**. Each class has **2 people**, so one class is **60 participant-minutes**.

A few classes a week: each teacher runs **3 classes a week**, about **4 weeks**, which is **24 classes** and **1,440 participant-minutes** a month.

A busier weekday month: each teacher runs **one 30-minute class each weekday**, **20 weekdays**, which is **40 classes** and **2,400 participant-minutes**.

Daily 30-minute classes all month, both teachers: **3,600 participant-minutes**.

| Volume | Participant-minutes | Amazon Chime SDK, standard call | LiveKit Cloud Build |
| --- | --- | --- | --- |
| One 30-minute class, teacher and student | 60 | **$0.10** | **$0** |
| A few classes a week, both teachers | 1,440 | **about $2.45** | **$0** |
| One class each weekday, both teachers | 2,400 | **about $4.08** | **$0** |
| Daily 30-minute classes all month, both teachers | 3,600 | **about $6.12** | **$0** |

These other Chime charges are not needed for a standard 720p class with audio, video, screen share, and no recording.

- High-definition sessions: **$0.0034** per attendee-minute, plus **$0.0001** per capacity-minute for the maximum number of attendees set on the session.
- In-call chat, if built with Amazon Chime SDK messaging, is billed separately from the video minutes: **$0.0007** per message sent, **$0.00001** per delivery, and **$5** per GB-month of message storage. A handful of class messages is a few cents.
- The React video kits named in the spec are UI libraries. The call minutes are the media bill.

Amazon Chime SDK is not on the AWS Free plan’s supported-service list. A new Free plan account cannot use it until advanced AWS features are turned on. New-customer AWS credits are separate from a Chime free tier. This note does not assume those credits.

LiveKit Build allowances are shared across a user’s free projects.

The AWS Price List also lists HD attendee-minute **$0.0034** and HD capacity-minute **$0.0001**.

## Sources

Checked 1 January 2027.

- [Zoom Video SDK](https://www.zoom.com/en/video-sdk/) — 20 free credits, and session minutes counted per participant. Five people for 10 minutes use 50 session minutes. Partial minutes round up.
- [Zoom developer pricing](https://zoom.us/pricing/developer) — Video SDK is billed by the minute. The public page’s rate card is loaded from [Zoom universal credit rates](https://zoom.us/pricing/universal_credit/rate): Video SDK Sessions **$0.0035/min**, 100 credits = $100 = 28,571 session minutes.
- [LiveKit pricing](https://livekit.io/pricing) and [pricing.md](https://livekit.io/pricing.md) — Build **$0/month**, **5,000** WebRTC minutes, **100** concurrent connections, **50 GB** downstream transfer. Build lists included minutes and no overage rate. Ship starts at **$50/month**, with **150,000** minutes included, then **$0.0005** per minute.
- [LiveKit quotas and limits](https://docs.livekit.io/deploy/admin/quotas-and-limits/) — on Build, the included allowance is a hard cap. After it is exceeded, new requests fail rather than incur overage charges. Allowances reset on the first of each calendar month.
- [LiveKit Cloud billing](https://docs.livekit.io/deploy/admin/billing/) — invoices at the end of the month; no invoice when nothing is due.
- [LiveKit administration overview](https://docs.livekit.io/deploy/admin/) — billing covers usage and payment methods.
- [LiveKit Projects API](https://docs.livekit.io/reference/api/projects/) — a card check can be required before the first free project for an email-link sign-in.
- [LiveKit Terms of Service](https://livekit.io/legal/terms-of-service) — sections 2.3 and 6.1, excess usage charged at pricing-page rates.
- [Amazon Chime SDK pricing](https://aws.amazon.com/chime/chime-sdk/pricing/) — standard call **$0.0017** per attendee-minute, 6-second billing. Messaging rates above come from the same page’s messaging examples.
- [Amazon Chime SDK FAQ, WebRTC billing](https://aws.amazon.com/chime/chime-sdk/faq/) — charged for each minute each attendee is joined.
- AWS Price List for Amazon Chime: [US East (N. Virginia)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonChime/current/us-east-1/index.json), [EU (London)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonChime/current/eu-west-2/index.json), [Asia Pacific (Mumbai)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonChime/current/ap-south-1/index.json). Standard attendee-minute **$0.0017**. The same offer is also published as CSV: [US East (N. Virginia)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonChime/current/us-east-1/index.csv), [EU (London)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonChime/current/eu-west-2/index.csv), [Asia Pacific (Mumbai)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonChime/current/ap-south-1/index.csv). HD attendee-minute **$0.0034**; HD capacity-minute **$0.0001**.
- [AWS Free Tier](https://aws.amazon.com/free/) and [services on the new AWS Free plan](https://docs.aws.amazon.com/accounts/latest/reference/supported-services-sign-up-new.html) — Amazon Chime SDK is listed as not supported on that Free plan.
