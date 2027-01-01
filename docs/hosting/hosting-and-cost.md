# SahaNetra — hosting, HTTPS, domain, and pilot cost

**Status:** Bhuvan's hosting decision, recorded 1 January 2027. Video decision recorded the same day: LiveKit, free Build plan. For now, no load balancer; the Node backend is reached directly over HTTPS at its public address. Hard requirement: every AWS resource is created by Infrastructure as Code, and deployment happens through GitHub CI/CD. No Spacelift. Nothing was created, bought, or deployed.  
**Date:** 1 January 2027  
**Spec context:** Draft at `/cursor/stores/self/docs/specs/sahanetra-mvp-spec.md`. Roles are teacher, student, and admin. The call includes screen share, reactions, and chat. A call supports four participants: two teachers and two students. Class pairing stays two teachers, each with one student. Focus loss raises a teacher siren. Meeting summaries are saved. This phase stores no recordings.

## Current decision

Bhuvan decided the hosting shape:

- The frontend stays on AWS Amplify.
- The Node.js backend runs on ECS. Amplify functions and Lambda are not the backend hosting path.
- For now, no load balancer. The Node backend is reached directly over HTTPS at its public address. The direct ECS address must still use HTTPS, because the Amplify rewrite requires an HTTPS target.
- Hard requirement: every AWS resource is created by Infrastructure as Code, and deployment happens through GitHub CI/CD. No Spacelift. The IaC covers Amplify, ECS Fargate, the public address, S3, secrets, and CloudWatch. Code lands on GitHub, and the pipeline applies Terraform or equivalent to create or update those resources.
- Park the domain name and Route 53 for now.
- Keep HTTPS on the Amplify URL until a domain is chosen.
- Domain purchase and Route 53 are deferred.

ECS is the chosen backend hosting path. Lambda is not a fallback in this plan. See `/cursor/stores/self/docs/hosting/backend-hosting.md`.

The original draft’s **$0/month** hosting claim assumed free static hosting, an in-memory summary, and no database. Saved summaries and admin review need a backend and storage. The frontend can still sit on Amplify Basic. The Node.js backend on ECS is always-on and is not $0. Live video stays on LiveKit Cloud, separate from the AWS host.

Prices below are public list prices checked on 1 January 2027, in US dollars, before tax. Confirm the live page before paying.

## 1. Host

Host the pilot on **AWS**, in the account the owner already knows.

Use **AWS Amplify** on the **Basic** plan ($0/month) for the frontend:

- the browser app (static files on Amplify’s CDN)
- Git-based build and deploy
- HTTPS on the default Amplify URL until a domain is chosen

The Node.js backend for room creation, call-token minting, saved summaries, and admin review runs on **ECS**. Amplify Hosting serves the React site. It does not run that API as Amplify functions.

Live audio, video, screen share, reactions, and chat stay on **LiveKit Cloud**, on the free Build plan. Bhuvan chose LiveKit. Zoom and Amazon Chime are not the video backend. AWS does not carry the media.

The free tier limit is **5,000 participant minutes per month**. The pilot targets four participants: two teachers and two students. Bhuvan does not want a paid tier. The proof of concept runs within the free allowance. If volume grows past that allowance, the choice is revisited. On Build, that allowance is a hard cap. After it is used up, new requests fail. The free tier does not start billing. See `/cursor/stores/self/docs/video/video-cost-four.md`.

Why this shape:

- Amplify Basic still fits the static frontend: 1 million CDN requests, 100 GB of data transfer, and 5 vCPU-hours of hosting compute (builds included). On Basic, hitting an allowance pauses that part until the next month. AWS says Basic is not billed for Amplify usage.
- The backend is a Node.js server. ECS runs that server. Sizing guidance targets four concurrent participants.
- Saved summaries stay in S3, as the spec requires. They are small text records for two teachers and two students.
- Admin login uses the single admin account in the spec. Cognito is not required for this pilot.

ECS is always-on. Sizing guidance targets **four concurrent participants**, with CPU and memory headroom for four streams plus screen share. Guidance only, not a purchase: **1 vCPU** and **2 GB** memory on one always-on task. That is above the smallest Fargate task of 0.25 vCPU and 0.5 GB, which is not the target for this call size. Nothing was bought.

An earlier public-list **estimate**, not a purchase: a 1 vCPU / 2 GB Linux/x86 Fargate task left on for a month is on the order of **$36/month** at N. Virginia list rates used in the earlier notes. That figure is an estimate only. Bhuvan decided, for now, there is no load balancer. The Node backend is reached directly over HTTPS at its public address. The direct ECS address must still use HTTPS, because the Amplify rewrite requires an HTTPS target.

Do not use CloudFront’s $0 flat-rate plan as the store for focus-loss summaries. That plan is a CDN allowance. Summaries belong in the application store, with access limited to the teacher at the end of class and to admin afterwards.

## 2. Where the code lives, and CI/CD to AWS

Hard requirement: every AWS resource is created by Infrastructure as Code, and deployment happens through GitHub CI/CD. No Spacelift. The IaC covers Amplify, ECS Fargate, the public address, S3, secrets, and CloudWatch. Code lands on GitHub, and the pipeline applies Terraform or equivalent to create or update those resources. Nothing here was created or deployed.

The owner already has GitHub (account `BhuvanRam`) and Origin (namespace `bhuvan-ram`). Current Amplify docs connect a deploy to **GitHub or GitLab**. They do not list Origin as a Git source. The required deploy path is GitHub CI/CD.

Intended flow:

1. Code lands on GitHub, on the production branch (for example `main`).
2. GitHub CI/CD applies Terraform or equivalent, which creates or updates Amplify, ECS Fargate, the public address, S3, secrets, and CloudWatch.
3. Amplify builds the frontend in the AWS account. A successful frontend build replaces the live site. Other branches can deploy to a preview URL.
4. The Node.js backend is built as a container image and deployed to the ECS Fargate service. The pipeline owns that apply. For now, there is no load balancer, and the Node backend is reached directly over HTTPS at its public address.
5. Call secrets (LiveKit API key and secret) stay in AWS Secrets Manager or Parameter Store. They are not committed, and they are not in Amplify environment variables the browser can read.
6. Pull requests can get a frontend preview deploy. Production deploy stays tied to the production branch.

Tests can run in the same build, or in GitHub Actions before the deploy. GitHub Actions on a private repo draws on the plan’s included compute. A pilot-sized build should stay inside that allowance. A separate AWS CodePipeline is optional: one V1 pipeline is free each month, and V2 includes 100 action-minutes. Spacelift is not used.

## 3. HTTPS and domain, high level

The domain name and Route 53 are parked. Do not register a domain, create a Route 53 hosted zone, or add a custom domain until a domain is chosen. Nothing here was done.

Until then:

1. Deploy the app on the default Amplify URL, which is already HTTPS.
2. Keep HTTPS on that Amplify URL. The certificate on the default Amplify URL has no additional charge.
3. If the call pages must work only on HTTPS, keep that as a deploy setting. Browsers already require a secure context for camera and microphone.

When a domain is chosen later, the earlier steps still apply: register it, add it in Amplify, use the certificate Amplify or ACM provisions, add the DNS records, and confirm the custom domain loads over HTTPS. A Route 53 hosted zone is **$0.50 per month** if DNS later lives in Route 53. Registering a `.com` on Route 53 is about **$16 per year**. Promotional AWS credits cannot pay the domain registration fee. Those costs stay deferred while the domain and Route 53 are parked.

## 4. Estimated monthly cost for a small pilot

**Headline, while the domain and Route 53 are parked: Amplify frontend and the default HTTPS certificate can still be about $0 per month on Amplify Basic. The ECS backend is always-on and is not $0. Sizing guidance is 1 vCPU and 2 GB for four concurrent participants; that is guidance, not a purchase. DNS and a domain are deferred. A later Route 53 hosted zone is about $0.50 per month, and a `.com` on Route 53 is about $16 per year. LiveKit video is $0 while the month stays inside the free Build allowance of 5,000 participant minutes.**

Pilot assumption used here: a few classes a week, a call that supports four participants, text summaries only, no recordings. That frontend traffic fits Amplify Basic.

| Item | Small-pilot estimate | Free or paid | Source |
| --- | --- | --- | --- |
| Amplify Basic (frontend hosting and CDN) | $0/month while usage stays inside the plan | Free plan; pauses at the allowance | [Amplify pricing](https://aws.amazon.com/amplify/pricing/) |
| Public HTTPS certificate | $0 | Free with ACM on Amplify | [ACM pricing](https://aws.amazon.com/certificate-manager/pricing/) |
| ECS backend | Always-on. Guidance, not a purchase: 1 vCPU and 2 GB for four concurrent participants, with headroom for four streams plus screen share. List-price estimate only: about $36/month for that task. For now, no load balancer; the Node backend is reached directly over HTTPS at its public address, and that address must still use HTTPS because the Amplify rewrite requires an HTTPS target | Paid | [Fargate pricing](https://aws.amazon.com/fargate/pricing/) |
| Route 53 hosted zone, if DNS is later on Route 53 | Deferred; $0.50/month if used | Paid; not in the current pilot bill | [Route 53 pricing](https://aws.amazon.com/route53/pricing/) |
| `.com` on Route 53 | Deferred; $16/year to register or renew (about $1.33/month) if that domain is chosen later | Paid; credits do not apply; not in the current pilot bill | AWS Route 53 domain price list, `.com` row $16.00; also listed as $16 flat on 31 Dec 2026 at [registrarprices.com](https://registrarprices.com/tld/com) |
| Cheaper `.com` registrars | Deferred; about $11–$12/year if a domain is chosen later | Paid; not in the current pilot bill | Same comparison, checked 1 Jan 2027: Cloudflare $11.17, Porkbun $11.81 |
| S3 summaries | Cents, often under $0.10 | No S3 free tier for accounts created after 15 July 2025. AWS solution cost pages dated November 2026 still list S3 Standard at $0.023/GB-month for the first 50 TB in N. Virginia | [S3 pricing](https://aws.amazon.com/s3/pricing/) |
| Cognito, only if admin later needs a managed login | $0 for a handful of admins | 10,000 monthly active users free | [Cognito pricing](https://aws.amazon.com/cognito/pricing/) |
| Git deploy of the frontend | $0 on Amplify | Included in the Amplify plan | Amplify continuous deployment docs |
| LiveKit Cloud Build | $0 while the month stays inside 5,000 participant minutes | Free Build plan. Bhuvan does not want a paid tier. After the allowance, new requests fail and the free tier does not start billing | [LiveKit pricing](https://livekit.io/pricing), [quotas and limits](https://docs.livekit.io/deploy/admin/quotas-and-limits/), [`docs/video/video-cost-four.md`](/cursor/stores/self/docs/video/video-cost-four.md) |

**LiveKit, stated carefully.** The free Build plan includes **5,000** WebRTC participant minutes a month, **100** concurrent connections, and **50 GB** of downstream data transfer. Four people in a 30-minute class use **120** participant minutes. The pilot targets four participants: two teachers and two students. Bhuvan does not want a paid tier. The proof of concept runs within the free allowance. Heavy testing on top of classes can use the minutes up. After the allowance, new requests fail. The free tier hard-stops that use and does not start billing. The allowance resets on the first day of each calendar month. If volume grows, the video choice is revisited. No LiveKit account was created for this note.

**What the original $0/month figure missed:** a domain, DNS, a database or object store for saved summaries, and an always-on backend. Amplify frontend hosting itself can still be $0 on Amplify Basic for this pilot. LiveKit video stays $0 while the proof of concept stays inside the free allowance. Domain and DNS costs stay deferred while the domain name and Route 53 are parked.

If the pilot later exceeds Amplify Basic, Pro is **$20/month**. That is a later-scale choice, not the pilot plan.

## 5. What can wait until the spec is finalized

Wait on all of the following until the draft’s open items are decided, especially admin login, how long summaries are kept, and whether the teacher can reopen saved summaries:

- Creating the AWS account resources, the Amplify app, the ECS Fargate service, the public address, the summaries bucket, secrets, or CloudWatch
- Choosing a domain, buying `sahanetra.com` or any other domain, and creating Route 53. These stay parked until a domain is chosen.
- Connecting GitHub CI/CD so the pipeline can apply Terraform or equivalent
- Turning on Cognito or any admin password flow
- Setting summary retention, backups, and who may delete a saved summary
- Creating a LiveKit Cloud project, and watching that proof-of-concept use stays inside the free 5,000 participant minutes
- Buying or creating an ECS task at the guidance size of 1 vCPU and 2 GB
- App Runner, Elastic Beanstalk, EC2, WAF beyond what Amplify Basic already includes, and a multi-account setup

The product spec records this hosting decision in section 13. It does not need file names, secret names, or a deploy script in the product spec.
