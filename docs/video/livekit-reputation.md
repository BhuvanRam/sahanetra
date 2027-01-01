# LiveKit reputation

**Status:** Research note only. Nothing was bought or deployed. The product spec was not changed.  
**Date:** 1 January 2027  
**Scope:** Public reputation of LiveKit as a company and as video infrastructure: reviews, official case studies, community feedback, production use for video and classroom-style products, named customers, and common complaints.  
**Rule used here:** Quotes and customer names appear only when a fetched page stated them. Vendor marketing is labelled as vendor marketing.

LiveKit is the open-source WebRTC stack and hosted cloud that carries live audio, video, screen share, and data between apps. The same company now also sells voice-agent hosting. Those two reputations are related and should be read separately.

## Plain-language summary

LiveKit has a solid public reputation as production video infrastructure. Independent deployments back that up: the French government’s Visio meetings run on LaSuite Meet, which is built on LiveKit; OpenTalk, a German conferencing product, moved its media layer to LiveKit in 2025; SpatialChat’s help centre and Crowdcast’s own docs say those products use LiveKit for video. LiveKit itself publishes case studies and a customer list that includes OpenAI for ChatGPT voice, plus names such as Salesforce, Spotify, Coursera, and Skydio. Coursera is named. No official page found here says Coursera uses LiveKit for classrooms.

Public review sites are thin. On 1 January 2027, G2 showed **4.8/5 from 2 reviews**, and G2 said that was too few for buying insight. Product Hunt showed **5.0 from 44 reviews**, mostly about low latency, open source, and voice AI. Trustpilot showed **3.8 from 2 reviews**. Capterra and TrustRadius did not yield a usable LiveKit review set in this check. The GitHub server repo had about **23,000 stars**. That is developer adoption, and it is a different signal from buyer reviews.

Complaints that keep coming up are operational. Self-hosting WebRTC, TURN, certificates, Redis, and Kubernetes takes real work. LiveKit Cloud publishes frequent incidents; several in 2026 disconnected callers or broke joins, and many others hit dashboards, agents, or phone calling. Screen share on the sample Meet app has an open report of becoming blurry. Agents docs sometimes lag breaking changes. One G2 reviewer found paid concurrency and Enterprise pricing hard. The free Build plan lists community support only. The 99.99% figure on the pricing page is an uptime target. The terms of service say it is a service objective, and service credits need a separate Enterprise agreement.

For a small one-to-one video class, the public record supports LiveKit as proven for live video. The record does not include an official LiveKit case study of a one-to-one classroom. A pilot would still need its own join, reconnect, and screen-share test.

## Company standing

LiveKit launched as open-source realtime audio and video infrastructure in 2021. The founders’ own launch post describes the gap they were filling: managed services from Twilio, Agora, or Daily for well-funded teams, and Zoom or Discord for everyone else.

On 22 January 2026, LiveKit announced a **$100 million Series C** at a **$1 billion** valuation, led by Index Ventures, with Salesforce Ventures, Hanabi Capital, Altimeter, and Redpoint. TechCrunch reported the same round and said LiveKit powers OpenAI’s ChatGPT voice mode. TechCrunch also named xAI, Salesforce, and Tesla as customers, and mentioned 911 operators and mental-health providers. Those extra names are from TechCrunch, not from LiveKit’s own Series C post.

LiveKit’s homepage, checked 1 January 2027, claims SOC 2 Type 2, HIPAA, GDPR, **99.99% uptime**, **100 ms** global latency, **300,000+** developers, **3,000,000,000+** calls a year, and **19+** regions. The security overview says SOC 2 Type II for Security, Availability, and Confidentiality is active, with the report under NDA. ISO 27001, ISO 27018, and PCI DSS are listed as in progress. Those homepage numbers are company claims.

The public server repository, [livekit/livekit](https://github.com/livekit/livekit), is Apache-2.0 and written in Go. The GitHub API, checked 1 January 2027, reported **22,964** stars and **2,743** forks. The README says LiveKit carries billions of calls a year for companies including Salesforce, Nvidia, Oracle, SAP, Deutsche Telekom, Spotify, Tinder, Coursera, Headspace, Skydio, Retell, Decagon, Cresta, and HeyGen.

LiveKit Cloud’s security overview also says the company does **not** recommend self-hosting for production workloads with significant security or compliance requirements, and that it does not publish a formal hardening guide. Self-hosted operators own patching, monitoring, and hardening.

## Review sites

### G2

[G2’s LiveKit page](https://www.g2.com/products/livekit/reviews), fetched 1 January 2027, showed **4.8 out of 5** from **2** reviews, both in the last 12 months. The page said there were not enough reviews for G2 to provide buying insight. The product blurb on that page still describes live video, calls, games, and robotics.

- Devashish K., CTO, small business, 23 September 2026, **5/5**, title “Incredibly Easy Setup with Frequent, Useful Updates.” Liked easy setup on cloud or self-host, and frequent useful updates. Disliked cumbersome Python package management across providers, and missing voice-agent providers that competitors offer. Said the product helps build production voice agents for **10k+** active users.
- Viren S., data science, mid-market, 21 March 2026, **4.5/5**, title “Scalable, Feature-Rich, But Pricing Concerns.” Liked ease of integration, scalability, noise suppression, echo cancellation, and STT/TTS/LLM/SIP support. Disliked a concurrency limit of **5 users** on the paid version, and said the enterprise plan is not affordable. Said they deploy voice bots for fintech customer support.

Those two reviews are about voice agents. They are a small sample. The concurrency complaint should be checked against the live pricing page: on 1 January 2027, Build listed **5** concurrent **agent sessions** and **100** concurrent **WebRTC connections**. Ship listed **20** agent sessions and **1,000** WebRTC connections. A 1-to-1 class uses WebRTC connections. The reviewer’s “5 users” line matches the agent-session row more closely than the video-connection row. The review itself does not say which limit was meant.

### Product Hunt

[Product Hunt](https://www.producthunt.com/products/livekit/reviews), fetched 1 January 2027, showed **5.0** from **44** reviews and **727** followers. The listing tags include video conferencing, video and voice calling, and realtime voice AI. Product Hunt’s own summary says reviewers praise low-latency, reliable realtime audio, especially for voice agents, and that founders of products such as Inworld, SpatialChat, and Empacer describe it as straightforward to plug in, dependable in production, and flexible because the stack is open source. The same summary’s main caution is that self-hosting across regions takes operational work, and one user still asks how poor networks and audio sync are handled out of the box. That summary is Product Hunt’s, labelled as summarized with AI.

A review on that page from Sean Dean of worldinmotion, writing about District AI, said they self-host the open-source stack in several regions and called the server “genuinely open source, not a demo tier.” The same review said multi-region self-hosting takes real operations work: TLS and certificates for TURN, and keeping SIP, server, and agent versions in step.

A shorter Product Hunt note from Arun Tamang said the open-source, modular design is easy to plug into, and asked how teams handle poor networks and audio sync.

### Trustpilot, Capterra, TrustRadius

[Trustpilot](https://www.trustpilot.com/review/livekit.io) showed a TrustScore of **3.8** from **2** reviews, both published as 5-star text. Trustpilot said the company had not invited customers recently, so reviews may not be representative.

- Raza Haider, 23 September 2026, said LiveKit was “extremely smooth” inside Loopless AI for voice calling agents, with reasonable per-minute credits and “great customer support.”
- Donald “DOC” OConnor, 16 July 2026, said LiveKit Server, Ingress, and Egress replaced a self-built WebRTC and coturn setup, and recommended it for meetings and live guests.

Capterra searches on 1 January 2027 did not return a LiveKit product page with counted reviews. A third-party comparison from October 2026 said LiveKit was listed on Capterra as LiveKit Agents with no reviews counted. TrustRadius searches did not return a LiveKit review page. Those absences mean buyer-review coverage is thin. They are a weak signal about product quality.

FeaturedCustomers shows a **4.8/5** score “based on 410 reference ratings” and reprints vendor testimonials, including Polymath Robotics and the PopStage quote also used on LiveKit’s site. That page is a reference catalogue, not an independent review sample.

## Official case studies and named customers

LiveKit’s [customers page](https://livekit.com/customers) and its markdown version, checked 1 January 2027, list case studies and a longer name list. Case-study quotes below are copied from that page or from the linked LiveKit blog post.

| Name | What LiveKit’s page says | Kind of use |
| --- | --- | --- |
| OpenAI | Uses LiveKit to deliver voice to millions of ChatGPT users. | Voice, at large scale |
| SAP SE | Voice experiences at enterprise scale. Quote from Jonathan von Rüeden. | Voice AI |
| Polymath Robotics | Low-latency video for robots. Quote from Ilia Baranov. Blog post dated 9 September 2025. | Live video |
| Skydio | Remote observation and teleoperation of drones. | Live video |
| Playback | Scale and predictable cost for sports entertainment. Quote from Ari Borensztein. | Realtime product |
| Assort Health | Voice agents for patient calls. Quote from Jeffery Liu. Blog says more than 20 million patient interactions on LiveKit. | Voice |
| Very Good Ventures | Audio, video, and race telemetry. Quote from Kyle Crouse. | Video and data |
| Casper Studios | LiveKit ran the Stranger Things x Doritos telethon experience. Quote from Derek Gibbs. | Live experience |
| Serve, Acuity Health, Woizer | Voice-agent simulation and production calls. | Voice |
| PopStage | Workshops and trainings. Quote from Grant Forrest on the [video conferencing page](https://livekit.com/use-cases/video-conferencing). | Live workshops |

The same customers page also names, without a case study on that page: SpaceXAI, Headspace, Salesforce, SpeakAI, Nvidia, Hello Patient, Tinder, Portola, HeyGen, Oracle, Spotify, Whatnot, Fanatics, Matrix, Decagon, Zocdoc, Retell, Cresta, micro1, Coursera, Axon, Ultravox, Deutsche Telekom, and Telli.

LiveKit’s own [OpenAI partnership post](https://livekit.com/blog/openai-livekit-partnership-advanced-voice-realtime-api), 3 October 2024, says ChatGPT Advanced Voice captures speech with a LiveKit client SDK, streams it over LiveKit Cloud, and streams the reply back the same way. That is an official vendor account of a large production voice deployment.

The Polymath [case study](https://livekit.com/blog/how-polymath-robotics-uses-livekit-to-remotely-operate-heavy-machinery) is the clearest official live-video story. Troy Gibb said industrial robots need bitrate and latency visibility, and that LiveKit “solved 80% of the latency problem right out of the box” for teleoperation that wants sub-100 ms and at least 30 frames per second. The same post says the team first tried other tools and hit laggy video, memory growth on robots, and limited support. This is robotics video, and it is evidence that LiveKit is used for demanding live video.

Most current official case studies are voice AI. That matches the company’s 2026 marketing. It leaves fewer official write-ups of classroom or meeting products than the video deployments below.

## Production video, including classroom-style products

LiveKit’s [video conferencing page](https://livekit.com/use-cases/video-conferencing) markets meetings, breakout rooms, therapy sessions, and **digital classrooms**. It says adaptive streaming can support hundreds of students in a lecture, with moderation APIs and data channels. That page is product marketing. PopStage is the customer story on it: workshops and trainings, with a quote about Cloud analytics and global scale.

Independent production evidence for video:

- **French government Visio.** [La Suite numérique](https://lasuite.numerique.gouv.fr/produits/visio) describes Visio as the state’s video tool, used already by fifteen ministries and many administrations, with screen share, chat, reactions, and meetings up to 150 participants. The [LaSuite Meet docs](https://raw.githubusercontent.com/suitenumerique/meet/main/docs/index.md) say the app is built on LiveKit and powers Visio. The [Meet README](https://raw.githubusercontent.com/suitenumerique/meet/main/README.md) says Prime Minister Sébastien Lecornu announced full deployment of Visio to all public servants on 29 January 2026. DINUM’s [technical sheet](https://lasuite.crisp.help/en/article/technical-sheet-7axyzl/), updated 20 June 2025, says Visio uses LiveKit as the main platform for stream management. The GitHub API reported **2,550** stars on [suitenumerique/meet](https://github.com/suitenumerique/meet). This is large-scale production video conferencing. It is a government meeting service, and the pages reviewed here do not describe it as a classroom product. The Meet docs do include a getting-started path addressed to “participants, hosts and teachers.”
- **OpenTalk.** On [15 April 2025](https://opentalk.eu/en/news/webrtc-upgrade-opentalk-switches-livekit), OpenTalk said it switched its WebRTC layer from Janus to LiveKit after a 2024 proof of concept. The post says the hosted service had already switched at the beginning of March, and that OpenTalk then ran smoothly with LiveKit. The migration revised 160 files. They first overlooked features such as mute-all, then finished those before the switch. This is a conferencing vendor choosing LiveKit for production.
- **SpatialChat.** The [SpatialChat help centre](https://how.spatial.chat/help/control-and-management/video-conferencing-recordings-transcripts/) says SpatialChat uses LiveKit’s video conferencing platform and WebRTC “to allow for more participants in a call and improve stability.”
- **Crowdcast.** Crowdcast’s [subprocessor list](https://www.crowdcast.io/subprocessors), updated 17 December 2026, lists LiveKit for real-time video and streaming. Crowdcast’s [firewall docs](https://docs.crowdcast.io/en/articles/9522256-ensuring-access-to-crowdcast-events-firewall-network-requirements) say “Crowdcast uses LiveKit as our video infrastructure provider” and tell IT teams to allow `livekit.cloud`. Crowdcast also warns that workplace or school networks can block going live or joining. That is a general WebRTC constraint, and it applies to class networks too.

Classroom-style products that say they use LiveKit, from the vendors’ own pages:

- [Teamlilit](https://teamlilit.com/en/virtual-classroom-software) sells a tutoring classroom and says HD video and audio are “powered by LiveKit.” Solo is one tutor and one student.
- [Celebra](https://www.celebra.school/docs/teacher/virtual-classroom) documents a teacher virtual classroom “powered by LiveKit,” with screen share, chat, and attendance.
- [Tucon](https://www.tucon.net/features/video) says its video classroom is “powered by LiveKit.”

Those three pages show that tutoring and school products choose LiveKit for the live class. They are vendor statements about their own products. They do not publish uptime, class volume, or independent reviews.

Coursera appears on LiveKit’s customer list and README. No Coursera page or LiveKit case study found in this check describes how Coursera uses LiveKit. Treat the name as a vendor customer listing only.

Press coverage agrees with the video story. [The Stack](https://www.thestack.technology/inside-the-open-source-project-powering-frances-video-platform-revolution/), 11 February 2026, said LiveKit underpins Visio and has been adopted by OpenAI, Oracle, and Spotify. Oracle and Spotify also appear on LiveKit’s own lists.

**Verdict on “production-proven for video class platforms”:** LiveKit is production-proven for live video conferencing, including a national government meeting service and commercial meeting and event products. Classroom and tutoring products publicly say they run class video on LiveKit. LiveKit’s own featured case studies are mostly voice and robotics. A one-to-one class is a small use of the same video stack. Public evidence supports that the stack can carry a class. Public evidence does not replace a pilot test of join, audio, screen share, and reconnect on the browsers and networks the class will actually use.

## Community feedback

Hacker News comments are individual engineers, not a survey.

- On 5 January 2024, [roshanj](https://news.ycombinator.com/item?id=38879705) wrote that LiveKit was an open-source SFU they had “great experience” with: “Great docs, modern, easy to deploy (it's a golang binary),” plus egress for recording, and a Cloud mesh that lets peers connect to a nearby SFU.
- On 3 April 2026, [progbits](https://news.ycombinator.com/item?id=47625102) wrote: “I'm running a selfhosted livekit deployment at work and it's a major pain in the ass.” A LiveKit-associated account, Sean-Der, replied asking what was painful. The thread does not record a follow-up from the original commenter.
- A 2022 launch thread, [LiveKit on Hacker News](https://news.ycombinator.com/item?id=31447046), included a drone remote-operation builder who said they had been impressed by delivery speed and support. That comment is old. It matches the later Polymath video story.

LiveKit’s own community forum is active, and staff answer there. One documented example: in April 2026, a LiveKit staff reply on the [`metrics_collected` thread](https://community.livekit.io/t/metrics-collected-is-deprecated-whats-the-right-replacement/734) confirmed that the docs still described a deprecated Agents event, and said the docs would be updated. Later replies walked through the replacement. The thread shows both a docs lag and a public support path.

Product Hunt and G2, above, are the main scored community samples. Both lean positive, and both are small or weighted toward voice AI.

## Common complaints

These are recurring public complaints, grouped by how often and how clearly they showed up. Each item names the source.

1. **Self-hosting is real operations work.** Product Hunt’s summary and Sean Dean’s review both say multi-region self-hosting needs TURN certificates and version alignment. The Hacker News comment from April 2026 calls a work self-host “a major pain.” LiveKit’s own [deployment docs](https://docs.livekit.io/transport/self-hosting/deployment/) say WebRTC servers are tricky because of UDP ports and public IP discovery, and that TURN needs its own domain and certificate. LiveKit’s security overview steers compliance-sensitive production use to Cloud.

2. **Self-hosted clusters can fail hard when Redis stays down.** [GitHub issue 4663](https://github.com/livekit/livekit/issues/4663), opened 12 July 2026 and still open when checked, describes a six-node Kubernetes deployment. The reporter says a Redis outage of about seven minutes led to about 53 minutes of signaling downtime, with pods killed together and unable to return to service until they were deleted by hand. Later comments and pull requests discuss probe and drain fixes. This is one operator’s report of self-hosted failure behaviour. LiveKit Cloud is a different control plane.

3. **Cloud incidents happen, including caller-facing ones.** LiveKit publishes them at [status.livekit.io](https://status.livekit.io/). Details are in the next section. The public incidents feed checked on 1 January 2027 returned 50 incidents from 5 June 2026 through 18 December 2026. The status site was operational on 1 January 2027.

4. **Screen share can look soft.** [livekit-examples/meet issue 569](https://github.com/livekit-examples/meet/issues/569), opened 10 December 2026 and still open when checked, reports screen share becoming blurry and pixelated for text, spreadsheets, slides, and shared video. The reporter said the same behaviour reproduced on the official [meet.livekit.io](https://meet.livekit.io/) demo in Microsoft Edge on Windows. Screen share is part of the class feature set, so this report is relevant. It is one open issue, and it is about the sample Meet app as well as a self-hosted copy.

5. **Agents APIs and docs move quickly.** Community and GitHub threads in 2026 show deprecations landing before the docs caught up, including `metrics_collected` and MCP server configuration. A March 2025 Reddit post in r/WebRTC said the Python backend docs were lacking. That post is about the Python SDK. Classroom video apps more often use the JavaScript SDK. The pattern still matters if the product later adds agents.

6. **Support and commercial terms are lighter on lower plans.** The [pricing page](https://livekit.com/pricing) lists community support on Build, email support from Ship, and a support SLA only on Enterprise. The [terms of service](https://livekit.com/legal/terms-of-service), last updated 28 December 2026, say Build is provided as-is, and that published uptime targets do not entitle the customer to credits unless an Enterprise agreement says so. One G2 reviewer called Enterprise unaffordable. That is one review.

7. **Restrictive networks still need firewall help.** Crowdcast’s docs tell schools and workplaces to allow LiveKit domains, TCP 443, and a wide UDP range for the best video. A class on a locked-down school network can fail even when the product works on a home connection.

8. **Voice-agent latency and silent provider failures.** Reddit threads in 2026 discuss voice-agent latency, filler-audio collisions, and a silent speech-provider billing failure. Those complaints are about agent pipelines. They are weaker evidence for a plain teacher-and-student video call. They matter if the class later adds a voice agent.

Search snippets also pointed at personal portfolio “case studies” with large classroom concurrency numbers. Those pages were not used. Several looked like marketing copy, and they were not official LiveKit or customer publications.

## LiveKit Cloud reliability record

Checked 1 January 2027. The status page said all systems operational. The homepage and pricing page state a **99.99%** uptime target for the realtime network. The terms say that target is a service objective.

Incidents below are from LiveKit’s public status API. Times are converted to Europe/London.

Caller-facing or join-facing examples:

- **31 October 2026, 07:10–07:43 Europe/London.** A software bug restarted media servers in several regions. LiveKit said about **18%** of participants in US East, US Central, US West, Canada, and Mexico were disconnected at least once, and many more than once. Most reconnected automatically, about half within 5 seconds. Each reconnect started a new session. Some people did not reconnect. A later postmortem said the trigger was a specific data-message pattern in multi-region rooms, and that a fix reached all regions by 08:49 UTC, which is 08:49 Europe/London.
- **22 June 2026.** Connection failures and SIP transfer errors in US Central, rated major. The postmortem said global routing moved most traffic within about one minute, clients reconnected, and a few in-progress recordings ended in a one-minute window. A similar event had happened on 18 June in US East.
- **16–23 October 2026.** Some new connections in US Central, US East, and EU Central got no response because of a cloud load-balancer fault. Most joins succeeded on retry. Some joins took longer than 5 seconds.
- **6–7 July 2026.** Elevated connection failures in Japan, then a replacement server that accepted only IPv6 and failed clients without IPv6 until it was removed.
- **27 July 2026.** Disconnects and slower session starts in US West / San Jose during a short network incident.
- **23 November 2026.** Short US network events. In one window, participants in affected rooms could not hear each other.

Many other incidents hit the Cloud dashboard, billing or analytics APIs, hosted agents, inference, SIP, or recording. Examples: dashboard login failures on 18 December 2026 and 18 November 2026; dashboard and analytics outages on 2 and 15 September 2026; observability upload failures rated critical on 13 October 2026, which LiveKit said did not interrupt the agent sessions themselves; recordings ending early in India in June 2026 and a small share of US East recordings in August 2026.

A small class can still be hit by a regional media restart. The October incident is the clearest public example of callers dropping. LiveKit’s postmortems are public, which helps operators see what happened. The volume of posted incidents also shows that Cloud is a living service with partial failures, dashboard outages, and occasional media interruptions.

## What this means for a small video class

LiveKit’s reputation is strongest as open, widely adopted realtime infrastructure, with public proof in government and commercial video products. Developer sentiment on Product Hunt and GitHub is favourable. Formal buyer reviews are too few to carry a purchasing decision.

The practical risks visible in public sources are screen-share clarity, reconnect behaviour after a drop, school or office firewalls, thin support on the free plan, and the extra work of self-hosting. Cloud incidents are published and have included mass disconnects. For a trusted pilot with two short one-to-one classes at a time, those risks are testable: join from the browsers the teachers and students use, share a text-heavy screen, drop and rejoin, and try a restricted network.

This note does not choose a video vendor and does not change the product spec.

## Sources

Checked 1 January 2027 unless a page date is given.

**LiveKit**

- [LiveKit homepage](https://livekit.com/) — company claims, OpenAI voice, compliance badges, customer quotes.
- [Customers](https://livekit.com/customers) and [customers.md](https://livekit.com/customers.md) — case studies and named customers.
- [Video conferencing use case](https://livekit.com/use-cases/video-conferencing) — classrooms, moderation, PopStage quote.
- [Polymath Robotics case study](https://livekit.com/blog/how-polymath-robotics-uses-livekit-to-remotely-operate-heavy-machinery) — live video, 9 September 2025.
- [OpenAI partnership](https://livekit.com/blog/openai-livekit-partnership-advanced-voice-realtime-api) — ChatGPT Advanced Voice on LiveKit Cloud, 3 October 2024.
- [Series C](https://livekit.com/blog/livekit-series-c) — $100 million at a $1 billion valuation, 22 January 2026.
- [Pricing](https://livekit.com/pricing) — 99.99% uptime target, WebRTC connection limits, support tiers.
- [Terms of service](https://livekit.com/legal/terms-of-service) — uptime targets are service objectives; Build is as-is.
- [Security overview](https://livekit.com/security/overview) — SOC 2 Type II, self-hosting caution, Cloud architecture.
- [Launch post](https://medium.com/livekit/and-were-live-kit-5dc7fe03e1bd) — 8 July 2021 origin story.
- [Server README](https://github.com/livekit/livekit) — production customer sentence, Apache-2.0.
- GitHub API for [livekit/livekit](https://api.github.com/repos/livekit/livekit) — 22,964 stars, 2,743 forks.
- [Self-hosting deployment](https://docs.livekit.io/transport/self-hosting/deployment/) — UDP, public IP, TURN certificates.
- [Status](https://status.livekit.io/) and [incidents API](https://status.livekit.io/api/v2/incidents.json) — incident history.

**Reviews and community**

- [G2 LiveKit reviews](https://www.g2.com/products/livekit/reviews) — 4.8/5, 2 reviews.
- [Product Hunt reviews](https://www.producthunt.com/products/livekit/reviews) — 5.0, 44 reviews.
- [Trustpilot](https://www.trustpilot.com/review/livekit.io) — 3.8, 2 reviews.
- [FeaturedCustomers](https://www.featuredcustomers.com/vendor/livekit) — vendor reference catalogue.
- [Hacker News, January 2024](https://news.ycombinator.com/item?id=38879705) — positive SFU comment.
- [Hacker News, April 2026](https://news.ycombinator.com/item?id=47625102) — self-hosting complaint.
- [Hacker News launch thread, 2022](https://news.ycombinator.com/item?id=31447046) — early production comment.
- [Community forum, metrics deprecation](https://community.livekit.io/t/metrics-collected-is-deprecated-whats-the-right-replacement/734) — docs lag, staff replies.
- [GitHub issue 4663](https://github.com/livekit/livekit/issues/4663) — self-hosted Redis and Kubernetes failure report.
- [Meet issue 569](https://github.com/livekit-examples/meet/issues/569) — blurry screen share report.

**Independent production use**

- [Visio product page](https://lasuite.numerique.gouv.fr/produits/visio) — French state video tool, fifteen ministries.
- [LaSuite Meet docs](https://raw.githubusercontent.com/suitenumerique/meet/main/docs/index.md) and [README](https://raw.githubusercontent.com/suitenumerique/meet/main/README.md) — built on LiveKit; Visio rollout date.
- [Visio technical sheet](https://lasuite.crisp.help/en/article/technical-sheet-7axyzl/) — LiveKit as the stream platform.
- GitHub API for [suitenumerique/meet](https://api.github.com/repos/suitenumerique/meet) — 2,550 stars.
- [OpenTalk switch](https://opentalk.eu/en/news/webrtc-upgrade-opentalk-switches-livekit) — 15 April 2025.
- [SpatialChat help](https://how.spatial.chat/help/control-and-management/video-conferencing-recordings-transcripts/) — uses LiveKit for video conferencing.
- [Crowdcast subprocessors](https://www.crowdcast.io/subprocessors) and [firewall docs](https://docs.crowdcast.io/en/articles/9522256-ensuring-access-to-crowdcast-events-firewall-network-requirements).
- [Teamlilit classroom](https://teamlilit.com/en/virtual-classroom-software), [Celebra classroom](https://www.celebra.school/docs/teacher/virtual-classroom), [Tucon video](https://www.tucon.net/features/video) — tutoring or school products that say class video is powered by LiveKit.
- [TechCrunch, 22 January 2026](https://techcrunch.com/2026/01/22/voice-ai-engine-and-openai-partner-livekit-hits-1b-valuation/) — funding and customer names as reported by TechCrunch.
- [The Stack, 11 February 2026](https://www.thestack.technology/inside-the-open-source-project-powering-frances-video-platform-revolution/) — Visio, OpenAI, Oracle, Spotify.

## Limits

Review scores move. Customer lists are mostly LiveKit’s own. A named customer does not say which product feature that customer uses. Portfolio case studies and unsourced customer lists were left out. Proton Meet was left off the customer list because the current Proton Meet privacy policy fetched on this date does not name LiveKit. No hands-on call test was run for this note.
