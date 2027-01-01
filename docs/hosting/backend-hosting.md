# SahaNetra — where the Node.js backend should run

**Status:** Chosen path recorded 1 January 2027. The Node.js backend runs on ECS. For now, no load balancer; the Node backend is reached directly over HTTPS at its public address. Hard requirement: every AWS resource is created by Infrastructure as Code, and deployment happens through GitHub CI/CD. No Spacelift. Amplify functions and Lambda are not the backend hosting path. Nothing was created, bought, or deployed.  
**Date:** 1 January 2027  
**Spec context:** Draft at `/cursor/stores/self/docs/specs/sahanetra-mvp-spec.md`, sections 12 and 13. Frontend is React. Backend is Node.js. Cloud is AWS. Every AWS resource is created by Infrastructure as Code, and deployment happens through GitHub CI/CD. No Spacelift. The IaC covers Amplify, ECS Fargate, the public address, S3, secrets, and CloudWatch. Domain purchase and Route 53 are deferred. The pilot is two teachers, each with one student. A call supports four participants: two teachers and two students. Summaries are stored in S3. The backend must handle login, call-token minting, and summary reads.

## Direction note

Bhuvan's hosting decision: the frontend stays on AWS Amplify. The Node.js backend runs on ECS. For now, there is no load balancer. The Node backend is reached directly over HTTPS at its public address. The direct ECS address must still use HTTPS, because the Amplify rewrite requires an HTTPS target. Hard requirement: every AWS resource is created by Infrastructure as Code, and deployment happens through GitHub CI/CD. No Spacelift. The IaC covers Amplify, ECS Fargate, the public address, S3, secrets, and CloudWatch. Code lands on GitHub, and the pipeline applies Terraform or equivalent to create or update those resources. The domain name and Route 53 are parked. HTTPS stays on the Amplify URL until a domain is chosen.

ECS is the chosen backend hosting path. The API is a Node.js server on ECS. It does not run as Amplify functions and it does not run on Lambda.

Prices below are public list prices checked on 1 January 2027, in US dollars, before tax. Confirm the live page before paying.

## Answer

Amplify Hosting serves the React site. It does not host this Node.js API.

The Node.js backend runs on **ECS**. The React app calls `/api/...` on the Amplify URL. An Amplify Hosting rewrite forwards those requests to the ECS service over HTTPS. For now, there is no load balancer. The Node backend is reached directly over HTTPS at its public address. The direct ECS address must still use HTTPS, because the Amplify rewrite requires an HTTPS target. The Node.js process checks the teacher or admin password, mints the LiveKit call token, and reads summaries from a private S3 bucket. LiveKit secrets and password material stay on the server. LiveKit is the chosen video backend.

Sizing guidance targets four concurrent participants, with CPU and memory headroom for four streams plus screen share. CPU and memory numbers below are guidance, not a purchase. The custom domain is deferred. Until a domain is chosen, the site and the `/api` paths are on the Amplify URL.

## What the pilot needs from a backend

Three teachers or admin actions, plus the student join path:

- Teacher login and admin login, with a username and password.
- Call-token minting, so the browser can join LiveKit without holding the LiveKit secret.
- Summary reads. The teacher reads that teacher's saved summaries. Admin reads all of them.

The same Node.js process can also write a summary into S3 when a class ends. The browser never talks to S3 directly. Students do not log in. They join from the link the teacher shares, and the backend still decides whether that join may receive a call token.

Traffic is a handful of classes. A call supports four participants. The backend is idle most of the day, and ECS still keeps the process running.

## Does Amplify host the Node.js backend?

No. Amplify Hosting is the chosen frontend. The Node.js backend is on ECS.

### Amplify Hosting

Amplify Hosting is the Git-connected CDN product. It lists React as a supported single-page app. Its default platform for that kind of site is static hosting. That is the frontend path this pilot uses.

Amplify Hosting can also run a Node.js HTTP server. The [deployment specification](https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-deployment-specification.html) says the compute primitive runs a Node.js HTTP server on port 3000. That server is part of the Amplify app build. It is request-scoped compute, aimed at server-rendered pages and framework adapters. This pilot does not use that path for the API.

Terraform's `aws_amplify_app` resource can set `platform` to `WEB` or `WEB_COMPUTE`. A static React build stays on `WEB`. The Node.js API stays on ECS.

Amplify Hosting's own backend story points at Amplify functions, which are Lambda. See [Amplify Hosting pricing](https://aws.amazon.com/amplify/amplifyhosting/). This pilot does not use Amplify functions for the Node.js backend.

### The newer AWS Amplify

The newer [AWS Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html) adds a managed backend: PostgreSQL, sign-in, and a Data API. Custom Node.js work there is a Lambda function beside the app. That is not the chosen path. The spec requires Terraform to own the Amplify app, so Amplify Hosting remains the Amplify product this pilot defines in Terraform for the frontend.

### Amplify Gen 2

Amplify Gen 2 backends are TypeScript definitions deployed with `ampx pipeline-deploy`. They create Lambda, and often Cognito, AppSync, and DynamoDB. That toolchain owns the backend stack. It does not match "Terraform owns the entire AWS infrastructure," and it is not the chosen backend.

## Options beside the Amplify React site

| Option | Runs the Node backend? | Fit |
| --- | --- | --- |
| Amplify Hosting static site, API on ECS | Yes, on ECS | Chosen frontend and backend split |
| Amplify Hosting compute / Express in the same app | Yes, as the app's Node server | Not chosen |
| Newer Amplify managed backend | No custom Node.js. Postgres, sign-in, Data API | Not chosen. Wrong store, and weak Terraform coverage |
| Newer Amplify plus a separate Lambda, or Amplify functions | Yes, on Lambda | Not chosen |
| Lambda Event Function plus HTTP API | Yes, on Lambda | Not chosen |
| Lambda function URL, or Lambda Web Function | Yes, on Lambda | Not chosen |
| ECS on Fargate | Yes, a long-running Node server | Chosen backend hosting path. For now, reached directly over HTTPS at its public address. Sizing guidance: four concurrent participants |
| ECS Express Mode | Yes, a long-running Node server | Not chosen. It creates an Application Load Balancer |
| Elastic Beanstalk or plain EC2 | Yes | Not chosen |
| AWS App Runner | Was the simple container host | Closed to new customers since 30 April 2026. Do not start here |

### ECS

[ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html) runs the Node.js server as a container task. Bhuvan decided, for now, there is no load balancer. The Node backend is reached directly over HTTPS at its public address. [ECS Express Mode](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-overview.html) is what AWS now recommends instead of App Runner for new container apps. It creates a Fargate service and an Application Load Balancer, so it is not the path for this API.

Sizing guidance targets four concurrent participants, with CPU and memory headroom for four streams plus screen share. Guidance only, not a purchase: **1 vCPU** and **2 GB** memory on one always-on task. The smallest Fargate task of 0.25 vCPU and 0.5 GB is not the target for this call size. Nothing was bought.

An earlier public-list **estimate**, not a purchase: a 1 vCPU / 2 GB Linux/x86 Fargate task left on for a 730-hour month is on the order of **$36** at the [N. Virginia rates](https://aws.amazon.com/fargate/pricing/). That figure is an estimate only. For now, there is no load balancer. The Node backend is reached directly over HTTPS at its public address. The direct ECS address must still use HTTPS, because the Amplify rewrite requires an HTTPS target.

[App Runner](https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html) no longer accepts new customers.

### Other always-on hosts

[Elastic Beanstalk](https://aws.amazon.com/elasticbeanstalk/pricing/) has no platform fee. AWS's own minimal example is about $12/month: a `t3.micro`, an 8 GB disk, and a public IPv4 address. Beanstalk and plain EC2 are not the chosen path.

### Login does not need Cognito

The spec has two teacher accounts and one admin account, with passwords the owner provides. There is no self-service sign-up, SSO, or OAuth. The Node.js process can check those passwords and issue its own session. [Cognito](https://aws.amazon.com/cognito/pricing/) would work, and Lite or Essentials includes 10,000 monthly active users at no charge, but it adds a user pool this pilot does not need.

## Chosen shape

The custom domain below is deferred. Until a domain is chosen, the site and the `/api` paths are on the Amplify URL.

```text
Browser
  -> Amplify URL                    Amplify Hosting, React static files
  -> Amplify URL /api/...           Amplify rewrite, same origin
       -> ECS, Node.js, reached directly over HTTPS at its public address
            -> Parameter Store      passwords, session secret, LiveKit secret
            -> S3                   private summaries bucket
```

Amplify Hosting serves the React build. HTTPS stays on the Amplify URL until a domain is chosen. Infrastructure as Code defines Amplify, ECS Fargate, the public address, S3, secrets, and CloudWatch. GitHub CI/CD applies that code. Spacelift is not used.

The ECS task role can read the secrets and read the summaries prefix. If the same process writes summaries at the end of class, add `s3:PutObject` on that prefix only. The bucket stays private. Block public access. Teachers and admin receive summary text only through the API, after the Node.js process has checked the session.

Keep the LiveKit API secret and the password hashes out of the React bundle and out of Amplify environment variables that the browser can read. The ECS task reads them at runtime.

## How React calls the backend

Call same-origin paths, for example `fetch("/api/login")`, `fetch("/api/token")`, and `fetch("/api/summaries")`. Do not put the API hostname in the React source if the rewrite is in place.

Amplify Hosting supports a [reverse proxy rewrite](https://docs.aws.amazon.com/amplify/hosting/userguide/redirect-rewrite-examples.html). HTTPS is required for the target. For now, there is no load balancer. The Node backend is reached directly over HTTPS at its public address. The direct ECS address must still use HTTPS, because the Amplify rewrite requires an HTTPS target. Put the API rule before the single-page-app fallback, so `/api/...` is not rewritten to `index.html`:

```json
[
  {
    "source": "/api/<*>",
    "status": "200",
    "target": "https://<ecs-https-host>/api/<*>"
  },
  {
    "source": "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>",
    "status": "200",
    "target": "/index.html"
  }
]
```

The browser address bar stays on the Amplify URL. Session cookies or an `Authorization` header can be sent to `/api` without a cross-origin call.

A direct browser call to the ECS HTTPS public address also works. Then that URL needs CORS for the Amplify origin. The rewrite is the simpler browser setup.

Students use the same `/api/token` path. The join link carries no role in the query string. The backend decides the role from the link or the session, then mints the token.

## How Terraform defines the chosen hosting

Hard requirement: every AWS resource is created by Infrastructure as Code, and deployment happens through GitHub CI/CD. No Spacelift. The IaC covers Amplify, ECS Fargate, the public address, S3, secrets, and CloudWatch. Code lands on GitHub, and the pipeline applies Terraform or equivalent to create or update those resources.

Use the HashiCorp AWS provider, or equivalent Infrastructure as Code. The resources below are the infrastructure. Application code still has to be built and supplied. This note does not create any of them. The 1 vCPU and 2 GB figures are guidance, not a purchase.

**Amplify Hosting app.** `aws_amplify_app` with `platform = "WEB"`, a React build spec whose artifact directory is the static build output, the Git repository once it exists, and the two `custom_rule` blocks above. Add `aws_amplify_branch` for the production branch and `aws_amplify_domain_association` for the custom domain after that domain exists. The provider docs already show a reverse-proxy `custom_rule` for `/api/<*>`. See [`aws_amplify_app`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/amplify_app).

**ECS.** Terraform owns the cluster, task definition, service, networking, and the task and execution roles. The Node.js image is the backend. IAM on the task role is least privilege for the summaries bucket and the secret ARNs. See [`aws_ecs_cluster`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecs_cluster), [`aws_ecs_task_definition`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecs_task_definition), and [`aws_ecs_service`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecs_service). For now, there is no load balancer. The Node backend is reached directly over HTTPS at its public address. Task CPU and memory follow the guidance above until a purchase is approved.

**Summaries and secrets.** `aws_s3_bucket`, `aws_s3_bucket_public_access_block`, encryption, and a bucket policy that denies non-TLS access. `aws_ssm_parameter` with `type = "SecureString"` for the LiveKit secret, the session secret, and the password hashes. Standard parameters have no Parameter Store charge. Terraform can create the parameter names. The secret values should be written outside the committed Terraform files. Secrets Manager is the alternative if rotation or tighter secret auditing is wanted later; it is $0.40 per secret per month.

**CloudWatch.** Infrastructure as Code also covers CloudWatch for the ECS Fargate backend. This note does not create those resources.

**Who updates the Node.js image.** Code lands on GitHub. GitHub CI/CD applies Terraform or equivalent, which creates or updates the ECS Fargate resources. A later code change can publish a new image and roll the ECS Fargate service through that pipeline. The Amplify app, IAM, the public address, S3, secrets, and CloudWatch stay in Infrastructure as Code. Spacelift is not used. The React deploy stays on the Amplify app.

Place the ECS service and the bucket in one Region. The Amplify rewrite only needs the direct HTTPS public address of the ECS service.

## Pilot cost for this backend

| Item | Pilot estimate | Why |
| --- | --- | --- |
| ECS Node.js backend | Always-on. Guidance, not a purchase: 1 vCPU and 2 GB for four concurrent participants, with headroom for four streams plus screen share. List-price estimate only: about $36/month for that task. For now, no load balancer; the Node backend is reached directly over HTTPS at its public address, and that address must still use HTTPS because the Amplify rewrite requires an HTTPS target | Fargate list prices checked 1 January 2027 |
| S3 summaries | Cents, often under $0.10 | S3 Standard is $0.023 per GB-month for the first 50 TB in US East (N. Virginia), from the [AWS price list](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-1/index.csv) published 14 December 2026. Pilot summaries are small text objects |
| Parameter Store SecureString | $0 | Standard parameters have no additional charge; KMS request charges are negligible at this volume |
| Amplify Hosting for the React site | See `/cursor/stores/self/docs/hosting/hosting-and-cost.md` | Separate from the API bill |

The current spec stores summaries in S3 and names a Node.js backend. That backend runs on ECS. The current hosting decision is recorded in `/cursor/stores/self/docs/hosting/hosting-and-cost.md`.

## Lambda, demoted

An earlier note recommended Lambda behind an HTTP API as a fallback if Amplify could not run the Node backend as-is. That fallback is not part of the primary plan. Amplify functions and Lambda are not the backend hosting path. ECS is.

## What can wait

Do not create the ECS Fargate service, the public address, the bucket, secrets, CloudWatch, or the Amplify app until the spec is approved. When those resources are created, GitHub CI/CD applies Terraform or equivalent. Spacelift is not used. Domain purchase, Route 53, and the custom-domain association are deferred. HTTPS stays on the Amplify URL until a domain is chosen. Buying an ECS task at the 1 vCPU and 2 GB guidance size can wait until that setup is approved.

## Sources

- [Amplify Hosting welcome](https://docs.aws.amazon.com/amplify/hosting/userguide/welcome.html)
- [Amplify Hosting deployment specification](https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-deployment-specification.html)
- [Amplify Hosting redirects and reverse proxy](https://docs.aws.amazon.com/amplify/hosting/userguide/redirect-rewrite-examples.html)
- [Amplify Hosting pricing](https://aws.amazon.com/amplify/amplifyhosting/)
- [AWS Amplify welcome](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html)
- [Amplify and Amplify Hosting compared](https://docs.aws.amazon.com/amplify/latest/userguide/amplify-gen3-vs-amplify-hosting.html)
- [Amplify pricing](https://aws.amazon.com/amplify/pricing/)
- [Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html)
- [Fargate pricing](https://aws.amazon.com/fargate/pricing/)
- [ECS Express Mode](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-overview.html)
- [App Runner availability change](https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html)
- [Elastic Beanstalk pricing](https://aws.amazon.com/elasticbeanstalk/pricing/)
- [Cognito pricing](https://aws.amazon.com/cognito/pricing/)
- [S3 pricing](https://aws.amazon.com/s3/pricing/)
- [Secrets Manager pricing](https://aws.amazon.com/secrets-manager/pricing/)
- [Systems Manager Parameter Store pricing](https://aws.amazon.com/systems-manager/pricing/)
- [Terraform `aws_amplify_app`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/amplify_app)
- [Terraform `aws_ecs_cluster`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecs_cluster)
- [Terraform `aws_ecs_task_definition`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecs_task_definition)
- [Terraform `aws_ecs_service`](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecs_service)
- [Terraform AWS provider 6.75.0](https://registry.terraform.io/providers/hashicorp/aws/latest)
