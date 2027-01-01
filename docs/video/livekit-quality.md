# LiveKit video and audio quality — class pilot

**Status:** Research note only. No call was placed, and the product spec was not changed.  
**Date:** 1 January 2027  
**Pilot:** two teachers, each with one student. Classes are short. The class uses video, audio, and screen sharing.  
**Spec context:** Draft at `/cursor/stores/self/docs/specs/sahanetra-mvp-spec.md`. Teachers are described with IST timestamps, and students with London timestamps, so a class may cross India and the UK.

This note compares the products a browser classroom would embed: **LiveKit**, **Zoom Video SDK**, and **Amazon Chime SDK**. The Zoom Meetings app is a finished product teachers may already know. The Amazon Chime meeting app ended support on 20 February 2026. Neither of those apps is what this pilot would ship. Quality below is what the vendor documents, plus public incident notes. No side-by-side measurement was run.

## Plain-language assessment

LiveKit is good enough for this pilot.

Each class is two people, for a short time, with one screen share. That is an easy load for all three services. On a normal home connection, a teacher and a student should be able to see each other, hear each other, and read shared slides or a worksheet.

The picture and the sound will depend more on the laptop, the browser, the microphone, and the home network than on which of these three services is chosen. A weak Wi-Fi link, a blocked school firewall, or a laptop on speakers with no headphones will hurt any of them.

LiveKit’s own defaults already aim at a readable class:

- Camera video is published at more than one quality, and the server can send a lower quality when the network is weak.
- A shared screen keeps its sharpness when the network dips, and drops frames before it blurs the text.
- The microphone uses the browser’s echo cancellation and noise suppression, and LiveKit sends extra copies of audio packets so a lost packet is less likely to click or drop a word.

A few LiveKit settings are off until the app turns them on. The main ones are matching video quality to the size of the tile on screen, and pausing a video layer nobody is watching. For a two-person class those settings matter less than they would in a large meeting. They still help when the camera sits in a small tile beside a large screen share.

Zoom Video SDK is the more finished meeting-audio stack out of the box. Its docs say noise suppression and echo cancellation are on by default, and desktop browsers can turn on stronger AI noise suppression. Amazon Chime SDK can also run a clear class. Its camera adaptation needs more setup, and in a two-person call Chime turns camera simulcast off and relies on the browser to ask for a lower bitrate.

None of the three vendors published a measured bake-off for this class shape. Before the pilot, run one short class on the real networks, with screen sharing, and check that small text is readable and that both people can hear each other without echo.

## What this pilot needs

| Need | Why it matters in a 1-to-1 class |
| --- | --- |
| Clear speech | The lesson is a conversation. Echo, dropouts, and background noise stop the class. |
| A stable camera picture | Faces matter, but 720p is enough. Smooth motion matters more than a very sharp face. |
| Readable screen share | Slides, worksheets, and code need sharp text. A few dropped frames are acceptable for still pages. |
| Recovery on a weak link | Home Wi-Fi dips. The call should get softer or smaller, then recover, instead of freezing. |
| A short join and a stable short session | Classes are short. A slow join or a mid-class disconnect wastes the lesson. |

## Adaptive streaming

Adaptive streaming means the call changes video quality as the network, the device, or the size of the picture changes.

### LiveKit

LiveKit’s server forwards video. It estimates each viewer’s download bandwidth and sends the quality layer that fits. The JavaScript SDK publishes camera video with simulcast on by default: up to three versions of the same camera, typically a full layer plus 360p and 180p. When bandwidth is tight, LiveKit steps down, then steps back up when the network recovers.

Two extra features are available and are off in the JavaScript SDK defaults:

- **Adaptive stream** watches the size and visibility of each video tile. A small tile gets a lower layer. A hidden tile is paused. The JavaScript SDK requires `Track.attach()` for this to work. LiveKit React components pass room options through; they do not turn adaptive stream on by themselves.
- **Dynacast** pauses a published layer that nobody is receiving. With VP9 or AV1, Dynacast can pause a whole stream, not one layer inside it.

Camera video prefers smooth motion. If bandwidth is tight, LiveKit’s camera default keeps the frame rate and lowers resolution. The usual camera preset is 1280×720 at 30 frames per second, with a recommended ceiling around 1.7 Mbps.

For this pilot, simulcast plus the server’s bandwidth check is the part that matters. Adaptive stream is still worth turning on, because during screen share the camera is often a small tile.

### Zoom Video SDK

Zoom says the SDK adjusts video to the device and the network. On the web, the app asks for a target quality such as 720p or 1080p. Zoom staff have said that target is a maximum, and the SDK lowers quality if the network gets worse. The web SDK does not give the app low-level simulcast controls. Native SDKs expose Balance, Smoothness, and Sharpness preferences. The web docs do not expose that same preference control.

720p send and receive are documented for Chrome, Firefox, Safari, and Edge. 1080p send on the web needs a Chromium browser, WebAssembly, `SharedArrayBuffer`, at least 8 CPU cores, hardware acceleration, and a good network. Firefox and Safari cannot receive 1080p video on the web. For this pilot, 720p is the realistic web target on every major desktop browser.

Zoom’s recommended bandwidth for a 1-to-1 720p call is 1.2 Mbps up and down. Audio is listed at 60–80 kbps.

### Amazon Chime SDK

A standard Chime session supports camera video up to 1280×720 at 30 frames per second and 1.5 Mbps. With simulcast, the JavaScript SDK sends camera video at 15 frames per second. Without simulcast, the JavaScript library supports up to 30 frames per second.

Simulcast is off by default. The JavaScript guide says to turn it on only for Chrome 76 and later, and to pair it with a priority-based download policy. The same guide says simulcast is disabled when the meeting has two or fewer attendees, because the viewer can ask the sender to lower the bitrate directly. This pilot is exactly that two-person case. Camera adaptation then depends on that bitrate request, not on a second published layer.

Chime can also use scalable video coding, where one stream carries several quality layers and the service picks a layer for each viewer.

### Pilot reading

All three can adapt. LiveKit does it by default for camera video. Zoom does it inside the SDK, and the web app mainly chooses the highest quality to ask for. Chime can do it, but a two-person class does not use Chime’s camera simulcast, and the useful Chime settings have to be switched on.

## Audio clarity

A class needs speech that is easy to follow, with little echo and little room noise. Music lessons are the exception: strong noise removal can remove the instrument. This pilot’s spec describes a spoken class with screen share, so speech clarity is the right target.

### LiveKit

LiveKit uses Opus. The JavaScript SDK default audio preset is 48 kbps, which LiveKit labels as the music preset. Discontinuous transmission and redundant audio encoding are on by default for mono tracks. LiveKit recommends leaving redundancy on, because audio glitches are more distracting than the extra bandwidth.

Microphone defaults in the current JavaScript SDK turn on automatic gain control, echo cancellation, noise suppression, and the browser’s voice-isolation constraint. Those run in the browser. They are the baseline for a conferencing app on any LiveKit deployment.

LiveKit Cloud also includes Krisp background-noise suppression at no extra charge. Voice isolation, which tries to keep only the main speaker, is metered. The web Krisp filter is not supported on every browser; LiveKit says to check support, and Safari older than 17.4 is called out as unsupported. Krisp model files download from `integrations.livekit.io`. Self-hosted LiveKit gets the browser’s own cancellation. The stronger Cloud models are a Cloud feature.

Hi-fi settings exist, including stereo and bitrates up to 510 kbps, and they turn echo cancellation and noise suppression off. Those settings are for music or produced audio. A spoken class should keep the speech defaults.

### Zoom Video SDK

Zoom’s web docs say that by default Zoom uses noise suppression and echo cancellation. Desktop browsers can also turn on AI background-noise suppression, aimed at sounds such as barking, fans, clapping, and pen tapping. That stronger suppression can raise CPU use. “Original sound,” including high-fidelity or stereo audio, turns the stronger suppression off. The two modes conflict.

Zoom lists about 60–80 kbps for voice. The web SDK can request a 128 kbps high-bitrate mode.

### Amazon Chime SDK

Chime mixes audio on the server. Each person sends one audio stream and receives one mixed stream, with their own voice removed. Opus is used, up to 48 kHz. The architecture note says the default send bitrate is 32 kbps, and it can be raised to 64 kbps mono or 128 kbps stereo. The JavaScript audio profile can set the bitrate. Redundancy is on in the default audio profile constructor.

The JavaScript device controller asks the browser for echo cancellation, noise suppression, and automatic gain control.

Amazon Voice Focus is a stronger noise suppressor. AWS says it is included with WebRTC media sessions. It runs on the user’s device and uses more CPU. AWS says it is a poor fit when other sound matters, and it gives music lessons as the example. On the web, Voice Focus needs Web Audio. AWS warns that turning Web Audio on when Voice Focus is not supported can disable the browser’s own noise cancellation and make audio worse.

Echo Reduction is a separate machine-learning feature for people on speakers. It is off unless the meeting is created with it available, and AWS says extra cost applies. Standard WebRTC echo cancellation is the default.

### Pilot reading

All three can deliver clear speech on a headset or a quiet laptop. Zoom’s default meeting processing is the most ready-made. LiveKit’s browser defaults plus packet redundancy are enough for a spoken class, and Krisp is available on LiveKit Cloud if a home is noisy. Chime’s default is ordinary WebRTC processing; Voice Focus is available and included, with a CPU cost and a warning for music or unsupported browsers.

Headphones remain the simplest way to avoid echo, whichever service is used.

## Screen-share fidelity

For this class, fidelity means the other person can read the shared page. Slides and worksheets want sharp text. A shared video wants a higher frame rate.

### LiveKit

Screen share is a video track. On browsers other than Safari, capture defaults to 1080p. On Safari 17, LiveKit does not set a capture resolution, because setting one triggered a WebKit bug that produced a low-resolution share.

If the app does not set a screen-share bitrate, the JavaScript SDK picks an encoding from the captured size. For a 1080p capture, the matching preset is 1920×1080, up to 2.5 Mbps, and up to 15 frames per second. A 1080p share at 30 frames per second is supported as a higher preset, at 5 Mbps. It is not the automatic choice.

When bandwidth is tight, the screen-share default keeps resolution and drops frames, because text and interface clarity matter more than smooth motion. The app can mark the share as text, detail, or motion.

Screen audio is limited by the browser. LiveKit points to the browser compatibility table. Zoom’s browser table is more specific: tab audio and system audio on the web are Chrome and Edge only.

### Zoom Video SDK

Zoom documents screen-share send on desktop Chrome, Firefox, Safari, and Edge. Mobile browsers can receive a share and cannot send one. The share docs show a 1920×1080 render surface. They do not publish one maximum share resolution or bitrate.

By default, Zoom staff have said the Video SDK prefers resolution over frame rate. Sharing a video clip can be switched to prefer frame rate, and that mode needs WebAssembly and `SharedArrayBuffer`. Zoom’s system requirements say dual-core and single-core laptops can fall to about 5 frames per second while screen sharing, and recommend a quad-core processor.

Zoom’s bandwidth table lists screen sharing alone at 50–75 kbps, and 50–150 kbps with a video thumbnail. Those figures describe a low floor, not the bitrate of a sharp 1080p share. The docs do not say what bitrate a readable share actually uses.

### Amazon Chime SDK

A standard session supports content video up to 1920×1080. A high-definition session supports up to 3840×2160. Up to two people can share content at once. Screen capture uses the size of the shared screen or window, up to the session maximum.

AWS documents disagree on frame rate. The WebRTC media page and the public FAQ say screen capture can go up to 30 frames per second, limited by the device and browser. The “Using the Amazon Chime SDK” page says screen capture is supported up to 15 frames per second. The FAQ also says a standard-definition share is 1080p encoded at 1.5 Mbps, and a high-definition share is 4K at 2.5 Mbps.

The JavaScript content-share guide says the default content-share simulcast keeps the capture frame rate, and that default is 15 frames per second, with a lower layer at 5 frames per second. Simulcast for content share works with H.264 and VP8. On Chromium, AV1 has been the default content codec since SDK 3.28. If simulcast is requested with AV1, the SDK uses scalable video coding instead. VP9 content share in Chromium sends a single stream.

Mobile browsers cannot share a screen. iOS and Android browser support is audio and video only.

### Pilot reading

All three can show a 1080p-class share on a desktop browser, which is the right size for readable class material. LiveKit documents the capture size, the bitrate, the frame rate, and the choice to keep text sharp. Zoom documents that sharing works, and that the SDK prefers sharp video over frame rate, without publishing the share bitrate. Chime documents 1080p for a standard session, and its own pages disagree on whether the share runs at 15 or 30 frames per second.

For still pages, 15 frames per second is acceptable if the text stays sharp. If a teacher shares a playing video, the app should ask for a higher frame rate. That uses more upload bandwidth.

Students on a phone browser can watch a share on Zoom and Chime. They cannot start a share from those mobile browsers. LiveKit’s screen-share guide describes browser sharing through the browser’s screen picker. A phone-only student is a poor fit for sending a share on any of these web SDKs.

## Known limitations

### Shared by all three

- Quality follows the weaker of the two networks, the browser, and the device.
- School or office firewalls that block UDP, or that inspect encrypted traffic, can stop or delay the call. Each vendor documents a fallback through HTTPS, and that path can add delay.
- Browser screen sharing needs a desktop browser and a permission prompt.
- Tab or system audio is a browser feature, mainly on Chrome and Edge.
- A laptop with few CPU cores will struggle more while encoding a screen share and a camera at the same time.

### LiveKit

- Adaptive stream and Dynacast are off until the app enables them.
- The JavaScript SDK’s default camera codec is VP8. VP9 and AV1 are optional, and Safari does not support VP9. LiveKit can publish a backup codec when a viewer cannot decode the first choice.
- Safari screen capture has had resolution bugs. LiveKit’s Safari 17 workaround is to leave capture resolution unset.
- Krisp on the web does not run in every browser, and the model download needs `integrations.livekit.io`.
- LiveKit Cloud’s India region group has one location and no in-region backup. The Europe pinning group is France and Germany. LiveKit’s firewall host list includes London, Mumbai, and Hyderabad, so a UK or India user can land near home. A class with one person in India and one in the UK still has a long path between them. Pinning a project to one region can raise delay for the person outside that region. Region pinning is documented for the Scale plan or higher.
- LiveKit’s status feed recorded media incidents in late 2026. On 31 October 2026, media servers in several regions restarted, mostly in North America, and some participants were disconnected and rejoined. On 16 October 2026, some new connections to Frankfurt timed out. On 23 November 2026, some sessions could not hear other participants when audio forwarding between North American regions failed. LiveKit targets 99.99% uptime. These notes show that a cloud video service can still have a bad half hour.
- The free Build plan is a hard cap on minutes. That limit is a cost and capacity issue, covered in `/cursor/stores/self/docs/video/video-cost-four.md`. It is not a picture-quality limit while the class stays inside the allowance.

### Zoom Video SDK

- This comparison is the Video SDK, not the Zoom Meetings app. The Meetings app includes Zoom’s finished layout and defaults. A Video SDK app has to build that experience.
- On the web, 1080p camera video is limited to Chrome and Edge, and sending 1080p needs a strong machine and `SharedArrayBuffer`.
- Screen-share send is desktop only.
- Background-noise suppression on the web is desktop only.
- Firefox does not use Zoom’s WebRTC video mode. On browsers without that mode, Zoom uses WebAssembly.
- End-to-end encryption is not supported in the web SDK.
- The Video SDK region list in the join token includes India (`IN`) and European codes such as `DE` and `NL`. The UK is not in that token list. Zoom account settings can also allow Ireland (`IE`). By default Zoom says it connects each user to the closest fast data center.
- Zoom’s public status page lists Zoom Meetings and Video SDK as separate components. On 1 January 2027 both were shown as operational. This note does not treat a third-party outage count as a quality score.

### Amazon Chime SDK

- The Amazon Chime meeting app is no longer a supported classroom product. AWS ended that service on 20 February 2026. The Chime SDK remains available for audio, video, and screen sharing.
- Camera simulcast is off by default, documented for Chrome, and disabled for a two-person meeting.
- Camera simulcast sends 15 frames per second. A class that wants 30 frames per second should leave camera simulcast off, which is already Chime’s behavior for two people.
- AWS pages disagree on screen-share frame rate, 15 versus 30.
- Audio is mixed on the server. The app receives one mixed stream, so it cannot set a separate volume for one person’s raw audio track the way a forwarding server allows. In a two-person class that difference is small.
- Each Chime meeting is hosted in one media region. AWS says quality can suffer as the distance from that region grows. Mumbai and London are both media regions, which fits an India–UK class better than a single distant region. One of the two people will still be farther from the chosen region.
- Voice Focus and Echo Reduction need a capable device. Echo Reduction costs extra.
- In April 2026, a public Chime SDK issue reported frozen or black remote video on Chrome 147 and later. AWS said the backend fix was deployed and the issue was closed. The lesson for the pilot is to retest after a major browser update.
- Chime SDK SIP calling is a separate product. It stopped taking new customers on 29 October 2026. This pilot does not need phone dial-in.

## Comparison for this pilot

| Topic | LiveKit | Zoom Video SDK | Amazon Chime SDK |
| --- | --- | --- | --- |
| Adaptive camera video | Simulcast on by default. Server picks a layer from the viewer’s bandwidth. Adaptive stream and Dynacast are optional and off by default. | SDK adapts inside the service. Web app sets a target quality. No low-level simulcast control on the web. | Simulcast off by default, Chrome-oriented, and off for two attendees. Two-person calls adapt by bitrate request. SVC is available. |
| Usual camera size | 720p at 30 fps is the documented camera preset. 1080p is available as a preset. | 720p on major desktop browsers. 1080p web send only on strong Chrome or Edge machines. | Standard session up to 720p. 1080p camera needs a high-definition session. |
| Audio clarity | Browser echo and noise controls on by default. 48 kbps default. Packet redundancy on. Krisp noise suppression included on LiveKit Cloud. | Noise suppression and echo cancellation on by default. Stronger AI suppression on desktop browsers. | Opus mix from the server. Browser echo and noise controls. Voice Focus included, CPU-heavy. Echo Reduction optional and extra cost. |
| Screen share | 1080p capture by default outside Safari. About 2.5 Mbps and 15 fps for a 1080p share unless the app asks for more. Keeps resolution when the network dips. | Desktop send, mobile receive. Prefers resolution over frame rate. Share bitrate is not published. Weak CPUs can fall to about 5 fps. | Standard session up to 1080p. Docs disagree on 15 vs 30 fps. FAQ cites 1.5 Mbps for a standard share. Mobile browsers cannot share. |
| India and UK placement | Each person can connect near home, including London and India hosts on LiveKit’s published host list. The long path between the two countries remains. | Closest data center by default. Token regions include India. UK is not a token region code. | One media region per meeting. Mumbai and London are both available. The farther person carries more delay. |
| Main limitation for this pilot | Quality settings must be chosen on purpose. Cloud incidents have happened. Free-plan minutes are capped. | Web feature set depends on browser, CPU, and `SharedArrayBuffer`. This is not the Zoom Meetings app. | More setup for adaptation. Two-person simulcast is off. Frame-rate docs conflict. Meeting app is discontinued. |

## What to check in a trial class

A document review cannot replace one real class. A useful trial is one teacher and one student, on the networks they will actually use, for a short session:

1. Join with camera and microphone, preferably once on a headset and once on laptop speakers.
2. Share a page of small text and confirm the other person can read it without zooming wildly.
3. Share a short moving clip only if the class will do that, and see whether the motion stays watchable.
4. If one person is in India and one is in the UK, run that pair, not only two people on the same local network.
5. Repeat on the browsers the pilot will allow. Include Safari if any student will use it.
6. Note any join failure on school or home Wi-Fi.

If text is readable, speech is clear, and a brief network dip recovers, LiveKit is sufficient for this pilot.

## Sources

Checked 1 January 2027.

### LiveKit

- [Codecs and more](https://docs.livekit.io/transport/media/advanced/) — VP8, H.264, VP9, AV1, simulcast on by default, Dynacast, camera presets, redundant audio, hi-fi audio.
- [Subscribing to tracks](https://docs.livekit.io/transport/media/subscribe/) — adaptive stream, `Track.attach()`, simulcast quality controls.
- [LiveKit SFU](https://docs.livekit.io/reference/internals/livekit-sfu/) — server forwards without re-encoding, and chooses a layer from each subscriber’s bandwidth.
- [Screen sharing](https://docs.livekit.io/transport/media/screenshare/) — screen share as a video track; browser audio sharing limits.
- [ScreenShareCaptureOptions](https://docs.livekit.io/reference/client-sdk-js/interfaces/ScreenShareCaptureOptions.html) — 1080p capture default except Safari; Safari 17 resolution bug; `contentHint`.
- [TrackPublishOptions](https://docs.livekit.io/reference/client-sdk-js/interfaces/TrackPublishOptions.html) — camera prefers frame rate; screen share prefers resolution; screen-share encoding and simulcast layers.
- [JavaScript SDK defaults](https://raw.githubusercontent.com/livekit/client-sdk-js/main/src/room/defaults.ts) — VP8, 48 kbps audio preset, redundancy and discontinuous transmission on, echo cancellation and noise suppression on, adaptive stream and Dynacast off.
- [Screen-share presets](https://raw.githubusercontent.com/livekit/client-sdk-js/main/src/room/track/options.ts) — `h1080fps15` is 1920×1080, 2.5 Mbps, 15 fps; `h1080fps30` is 5 Mbps; camera `h720` is 1.7 Mbps at 30 fps.
- [Publish encoding selection](https://raw.githubusercontent.com/livekit/client-sdk-js/main/src/room/participant/publishUtils.ts) — if screen-share encoding is unset, the SDK picks a preset from the captured size; screen-share degradation default is maintain resolution.
- [Noise and echo cancellation](https://docs.livekit.io/transport/media/noise-cancellation/) — WebRTC cancellation on any deployment; Krisp on the web; Safari older than 17.4 unsupported for that filter.
- [LiveKit pricing](https://livekit.io/pricing) — Krisp background-noise suppression included; voice isolation metered; 99.99% uptime row; media transport described as worldwide delivery.
- [LiveKit Cloud](https://docs.livekit.io/intro/cloud/) — global mesh, nearest edge, 99.99% uptime target.
- [Regions and endpoints](https://docs.livekit.io/deploy/admin/regions/endpoints/) — India, Europe, and other region groups; India has one location; region list updated 25 October 2026.
- [Configuring firewalls](https://docs.livekit.io/deploy/admin/firewall/) — UDP recommendation, TURN fallback, inspection proxies, and hostnames including London, Mumbai, and Hyderabad. Updated 21 July 2026.
- [JavaScript SDK browser support](https://docs.livekit.io/reference/client-sdk-js/) — Chrome, Firefox, Safari, and Edge.
- [LiveKit status history](https://status.livekit.io/history.rss) — 31 October 2026 disconnections; 16 October 2026 Frankfurt connection timeouts; 23 November 2026 audio-forwarding failures.

### Zoom Video SDK

- [HD video](https://developers.zoom.us/docs/video-sdk/web/video-hd/) — web send and receive up to 1080p, one 1080p render at a time, automatic scaling, 720p or 1080p recommendations.
- [Browser support](https://developers.zoom.us/docs/video-sdk/web/browser-support/) — 720p and 1080p by browser, screen-share send on desktop only, tab and system audio on Chrome and Edge.
- [System requirements](https://developers.zoom.us/docs/video-sdk/system-requirements/) — bandwidth table, including 1-to-1 720p at 1.2 Mbps, and about 5 fps screen share on weak laptops.
- [Screen sharing](https://developers.zoom.us/docs/video-sdk/web/share/) — start and render a share; video-optimized share needs WebAssembly and `SharedArrayBuffer`.
- [Sound options](https://developers.zoom.us/docs/video-sdk/web/audio-sound-options/) — default noise suppression and echo cancellation; desktop AI noise suppression; original sound.
- [Service quality](https://developers.zoom.us/docs/video-sdk/web/quality/) — SDK optimizes frame rate and resolution to the device and network.
- [Authorize](https://developers.zoom.us/docs/video-sdk/auth/) — `geo_regions` values `AU`, `BR`, `CA`, `DE`, `HK`, `IN`, `JP`, `CN`, `MX`, `NL`, `SG`, `US`.
- [Zoom status](https://status.zoom.us/) — Zoom Meetings and Video SDK listed separately; both operational when checked.

### Amazon Chime SDK

- [How meetings use WebRTC media](https://docs.aws.amazon.com/chime-sdk/latest/dg/webrtc-media.html) — Opus audio, 720p standard video, 1080p standard content, simulcast at 15 fps, SVC.
- [Using the Amazon Chime SDK](https://docs.aws.amazon.com/chime-sdk/latest/dg/meetings-sdk.html) — audio mixed on the server, default 32 kbps, camera simulcast at 15 fps, screen capture up to 15 fps on that page, browser support.
- [Meeting FAQ](https://docs.aws.amazon.com/chime-sdk/latest/dg/chime-sdk-faq.html) — codecs, simulcast with VP8 and H.264, content share 1080p at 1.5 Mbps in standard sessions, screen capture up to 30 fps on that page.
- [Simulcast guide](https://raw.githubusercontent.com/aws/amazon-chime-sdk-js/main/guides/05_Simulcast.md) — simulcast off by default, Chrome, disabled for two or fewer attendees, content-share simulcast defaults.
- [Voice Focus and Echo Reduction](https://aws.github.io/amazon-chime-sdk-js/modules/amazonvoice_focus.html) — noise suppression, music-lesson warning, browser support, Echo Reduction as a premium feature.
- [Chime SDK features](https://aws.amazon.com/chime/chime-sdk/features/) — Voice Focus included with WebRTC media; standard session 720p camera and 1080p share.
- [Chime SDK pricing](https://aws.amazon.com/chime/chime-sdk/pricing/) — standard and high-definition session limits; speech enhancement described; Echo Reduction extra cost.
- [Meeting regions](https://docs.aws.amazon.com/chime-sdk/latest/dg/chime-sdk-meetings-regions.html) — one media region per meeting; distance can affect quality.
- [Available regions](https://docs.aws.amazon.com/chime-sdk/latest/dg/sdk-available-regions.html) — Mumbai and London host meeting media.
- [Amazon Chime end of support](https://aws.amazon.com/chime/getting-started/) — meeting service ended 20 February 2026; SDK not affected.
- [Chrome 147 video freeze](https://github.com/aws/amazon-chime-sdk-js/issues/3194) — April 2026 issue, closed after AWS said the backend fix was deployed.
