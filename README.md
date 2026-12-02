<div align="center">

<img src="public/kvieta-mark.svg" alt="Kvieta" width="120" />

# Kvieta website

### The official home of Kvieta — calm screen time for Windows.

[Visit kvieta.app](https://kvieta.app) · [Downloads](https://kvieta.app/download) · [Windows source](https://github.com/Rel0adediso/Kvieta-app) · [Android source](https://github.com/Rel0adediso/kvieta-mobile)

</div>

This repository contains the public website for Kvieta, a local-first Windows
application and its Android mobile companion for understanding screen time, building
calmer routines and setting gentle boundaries without turning time into punishment.

## What the site covers

- A clear introduction to Kvieta and its Insights, Personal and Family modes.
- Feature explanations for planning, focus, application rules and local history.
- The current Windows download and the new Kvieta Mobil (Android) companion app.
- Guides, frequently asked questions, privacy details and security limitations.
- Support and contact paths for questions, bug reports and product feedback.

## Product principles

Kvieta is designed around local ownership, understandable controls and honest
limits. The website follows the same approach: it avoids invented claims,
distinguishes shipped features from roadmap items and clearly labels Alpha
software and unsigned Windows packages.

## Current releases

- **Kvieta for Windows (v1.0.1)**: The primary Windows desktop application. It includes verified updates, Guardian protection, offline installer repair, and encrypted manager phone connections. Existing manager phones need to be paired again after updating.
- **Kvieta Mobil (Alpha 1.4)**: The Android companion application. Features instant push notifications (FCM), zero-cost in-app update checks, remote PC locking and pause, biometric or PIN extra-time approval, and live daily usage observation.

You can also install Kvieta for Windows with `winget install kvieta`.

The Windows package is intentionally unsigned, so Windows SmartScreen may show
an unknown-publisher warning. Checksums and the release manifest are published
with the installer on the [Windows release page](https://github.com/Rel0adediso/Kvieta-app/releases/latest).

## Run the website locally

Use Node.js 24 and npm. The site uses TanStack Start, React, Tailwind CSS, Vite, and Nitro.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Run `npm test` and `npm run typecheck` to check the code. Run `npm run build`
and `npm run preview` to serve the Cloudflare build locally. While the preview
is running, `npm run check:site` checks its public pages and links.

The public pages run locally without production credentials. The support inbox
and mail delivery use Cloudflare bindings and secrets described in the
[support inbox guide](docs/private-inbox.md). If you deploy a copy, use your own
Cloudflare resources and domain.

## Privacy

Kvieta does not require a Kvieta account or subscription. Screen-time history,
plans, rules, credentials and recovery material remain on the Windows device by
default. The website does not turn Kvieta into a cloud screen-time service.

For the full product source, license and issue tracker, visit the
[Kvieta application repository](https://github.com/Rel0adediso/Kvieta-app).
