# SahaNetra backend

Node.js API for teacher and admin login, student join, live session data, LiveKit room tokens, and saved summary reads.

This local build uses a filesystem object store in place of S3 and environment variables or files under `.local/secrets/` in place of AWS Parameter Store. It does not create AWS resources.

## Run locally

```bash
cd backend
npm install
npm start
```

The server listens on `http://127.0.0.1:3001` unless `PORT` is set.

No passwords or LiveKit keys are bundled. The process starts without them.

- If teacher or admin hashes are missing, `POST /api/login` returns `503` with `auth_not_configured`.
- If LiveKit URL, API key, or API secret is missing, `POST /api/token` returns `503` with `livekit_not_configured`.

Hash a password Bhuvan provides (the password is read from stdin, not from the command line):

```bash
npm run hash-password
```

Write the hash to `.local/secrets/TEACHER1_PASSWORD_HASH` (and the matching username file), or export the same names as environment variables. See `.env.example`.

## Tests

```bash
npm test
```

The HTTP contract the React app must call is in [`docs/api-contract.md`](../docs/api-contract.md).
