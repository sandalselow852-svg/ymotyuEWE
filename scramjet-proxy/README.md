# Roti Manis Scramjet service

This service hosts the Scramjet browser runtime and the Wisp WebSocket transport for the Instagram Viewer mode in Roti Manis. It is intentionally separate from Netlify Functions because the Wisp connection is a persistent WebSocket service.

## Run

```bash
npm install
npm start
```

The server listens on `PORT` (default `3030`) and exposes `/health`. `@mercuryworkshop/proxy-bootstrap` downloads the Scramjet/controller/utils bundles from npm at process startup.

## Network guardrails

Wisp is configured for HTTPS/443 only, TCP only, limited concurrent streams, no direct IP connections, and no private/loopback IP access. The host allowlist is limited to the viewer services provided by the Roti Manis app, Instagram, and common asset/CDN hosts. Add a domain only after verifying that a selected provider requires it.

## Browser

The browser UI is in `public/`. Its URL validator permits only the configured public viewer domains and Instagram. The parent Roti Manis UI may embed this browser; opening the service in a new tab is the fallback if a browser blocks a nested service-worker context.

## License and attribution

This service uses Scramjet and `proxy-bootstrap` from Mercury Workshop (AGPL-3.0-only) plus Wisp JS (LGPL-3.0-or-later). See the upstream repositories and license terms: https://github.com/MercuryWorkshop/scramjet and https://github.com/MercuryWorkshop/wisp-js. Keep the source and relevant license notices available when deploying modified network services.
