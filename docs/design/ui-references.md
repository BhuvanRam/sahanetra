# SahaNetra portal UI references

Checked 1 January 2027. Frontend is React.

Only kits and libraries that are open source under MIT, Apache-2.0, or BSD-2-Clause are listed as items that can be copied into the project. Paid, freemium-locked, copyleft, and unclear licenses are left out. Live product demos in group 2 are inspiration only. Do not copy proprietary screens, icons, or brand layouts.

MIT, Apache-2.0, and BSD-2-Clause still carry copyright. When copying code, keep the license notice.

## 1. Free UI kits and design systems (copyable)

- [shadcn/ui](https://ui.shadcn.com/) — **MIT.** Copy-paste React components you own in the repo; includes login and app shells.
- [Mantine](https://mantine.dev/) — **MIT.** Full React component library for forms, tables, modals, and app chrome.
- [Mantine UI](https://ui.mantine.dev/) — **MIT.** Ready application blocks: navbars, headers, stats, tables, and auth sections.
- [Ant Design](https://ant.design/) — **MIT.** Enterprise React design system suited to admin tables, filters, and forms.
- [Material UI](https://mui.com/material-ui/) — **MIT.** Production React components and theming for dashboards and forms.
- [Material UI free templates](https://mui.com/material-ui/getting-started/templates/) — **MIT.** Free dashboard, sign-in, and layout templates from the Material UI repo. Skip MUI Store premium templates.
- [Chakra UI](https://chakra-ui.com/) — **MIT.** Accessible React component system. Chakra UI Pro blocks are paid and not included.
- [HeroUI](https://heroui.com/) — **Apache-2.0.** Accessible React components on Tailwind CSS and React Aria.
- [Flowbite React](https://flowbite-react.com/) — **MIT.** Open-source React components. Flowbite Pro is a separate paid EULA and is not included.
- [daisyUI](https://daisyui.com/) — **MIT.** Tailwind CSS class kit that works in React for buttons, cards, nav, and dashboards.
- [HyperUI](https://hyperui.dev/) — **MIT.** Free Tailwind markup for app shells, side menus, tables, and an analytics dashboard; paste into React.

## 2. Live demos for layout inspiration only

These are not kits to copy.

- [Jitsi Meet](https://meet.jit.si/) — **Inspiration only.** Hosted Jitsi product. Browse join, in-call controls, chat, and screen share. The Jitsi Meet source is Apache-2.0; the hosted look and Jitsi trademarks are not a SahaNetra design to clone.
- [LiveKit Meet](https://meet.livekit.io/) — **Inspiration only** for the live call. The app source is Apache-2.0 and can be studied as code; do not treat the hosted page as a proprietary kit.
- [Moodle demo hub](https://moodle.org/demo) and [Mount Orange](https://school.moodledemo.net/) — **Inspiration only.** Teacher, student, and admin course views. Moodle is GPL, so it is not a UI kit to copy into this React app.
- [Open edX sandbox](https://sandbox.openedx.org/) — **Inspiration only.** Learner catalog and instructor course tools. Open edX is AGPL; layout reference only.
- [Google Classroom](https://edu.google.com/intl/en_US/workspace-for-education/products/classroom/) — **Inspiration only. Proprietary.** Teacher dashboard, class cards, and admin views. [classroom.google.com](https://classroom.google.com/) requires sign-in.
- [Khan Academy for Teachers](https://www.khanacademy.org/teachers) — **Inspiration only. Proprietary.** Teacher dashboard and class progress layout.
- [Microsoft Teams for Education](https://www.microsoft.com/en-us/education/products/teams) — **Inspiration only. Proprietary.** Class meetings, chat, and educator controls.
- [Google Meet](https://meet.google.com/) — **Inspiration only. Proprietary.** Meeting-code join and in-call layout. Meeting codes are a product pattern; the Meet UI is not copyable.
- [Zoom Meetings](https://www.zoom.com/en/products/virtual-meetings/) — **Inspiration only. Proprietary.** Join flow, gallery, reactions, chat, and meeting summaries. The SahaNetra MVP uses Zoom video; do not copy Zoom’s interface.
- [BigBlueButton](https://bigbluebutton.org/) — **Inspiration only.** Virtual classroom: teacher view, student view, chat, and whiteboard. Source is LGPL-3.0, so it is not a permissive kit. The public demo at https://demo.bigbluebutton.org/ is still named in official docs, but it did not respond when checked on 1 January 2027.

## 3. Dashboard and video-call component libraries

- [shadcn/ui dashboard blocks](https://ui.shadcn.com/blocks/dashboard) — **MIT.** Sidebar, header, stat cards, chart, and data table for teacher and admin screens.
- [Tremor](https://tremor.so/) — **Apache-2.0.** React chart and dashboard components for focus logs and summaries.
- [Tremor Blocks](https://blocks.tremor.so/) — **MIT.** Copy-paste KPI cards, chart blocks, and dashboard templates.
- [Ant Design Pro](https://pro.ant.design/) — **MIT.** Admin layout, access control, and list pages. The “Pro” name is the open-source admin boilerplate, not a paid license.
- [Refine Core](https://refine.dev/core/) — **MIT.** Headless React admin framework for lists, auth, and access control. Pair with an MIT or Apache UI kit above.
- [React-admin](https://marmelab.com/react-admin/) — **MIT.** Open-source admin lists, filters, and dashboards. React-admin Enterprise Edition is paid and not included.
- [LiveKit Components for React](https://docs.livekit.io/reference/components/react/) — **Apache-2.0.** Video tiles, grid and focus layouts, participant names, chat toggle, and screen-share controls.
- [Amazon Chime SDK Components for React](https://github.com/aws/amazon-chime-sdk-component-library-react) — **Apache-2.0.** Video grid, roster, control bar, device pickers, content share, and chat bubbles. [Storybook](https://aws.github.io/amazon-chime-sdk-component-library-react/?path=/docs/introduction--page).
- [Daily React](https://docs.daily.co/docs/daily-react) — **BSD-2-Clause.** Hooks and video/audio components for a custom call UI. Daily Prebuilt is a hosted Daily product; use it only as call-layout inspiration, not as a kit.
- [100ms Room Kit React](https://www.100ms.live/docs/javascript/v2/quickstart/prebuilt-quickstart) — **MIT.** Prebuilt React meeting UI with preview, tiles, chat, and leave flow. A 100ms account is required to join a live room; the UI source itself is MIT ([license](https://github.com/100mslive/web-sdks)).

## Left out

- Tailwind Plus / Tailwind UI: commercial license, closed to new customers.
- Chakra UI Pro, Flowbite Pro, MUI X Pro and Premium, React-admin Enterprise: paid or freemium-locked.
- MUI Store “free” admin templates that upsell a Pro edition (Berry, Mantis, Minimal, and similar).
- Stream Video React SDK: proprietary customer license.
- BigBlueButton, Moodle, and Open edX as code to copy: LGPL, GPL, or AGPL.
