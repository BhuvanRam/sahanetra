# SahaNetra frontend

Local React app for the SahaNetra classroom. No Docker is required.

```bash
cd frontend
npm install
npm run dev
```

The dev server listens on port 5173. The browser calls same-origin `/api` paths. Vite proxies those requests to:

`https://windsor-feelings-educated-michigan.trycloudflare.com`

That proxy is required because the backend currently allows browser calls only from localhost origins. Override the proxy with `API_PROXY_TARGET`. Set `VITE_API_BASE_URL` only when the browser should call a backend directly.

## Screens

- `/` teacher login and landing
- `/join/:joinToken` student join from the shared link, with consent
- `/class` four-participant LiveKit call
- `/summaries` teacher saved summaries, read-only
- `/admin` admin login
- `/admin/summaries` admin saved summaries, read-only

Students have no landing page. If login or LiveKit is not configured, the page shows that configuration error.
