# SahaNetra HTTP API contract

The React frontend calls same-origin `/api/...` paths. Locally the Node server listens on `http://127.0.0.1:3001`. Session cookies are HTTP-only. The same session value is also returned as `token` so a client may send `Authorization: Bearer <token>`.

Role is never taken from the URL query string. The backend decides teacher, student, or admin from the login session or the student join link.

No passwords or LiveKit keys are bundled. If they are missing, the server still starts.

## Configuration errors

| Condition | Route | Status | `error` |
| :--- | :--- | :--- | :--- |
| Teacher and admin hashes are not configured | `POST /api/login` | 503 | `auth_not_configured` |
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, or `LIVEKIT_API_SECRET` is missing | `POST /api/token` | 503 | `livekit_not_configured` |

Error body:

```json
{ "error": "livekit_not_configured", "message": "..." }
```

## Health and consent

### `GET /api/health`

```json
{
  "ok": true,
  "service": "sahanetra-backend",
  "storage": "local",
  "authConfigured": false,
  "livekitConfigured": false
}
```

### `GET /api/consent`

Returns the student consent notice from `docs/specs/consent.md`.

```json
{ "text": "..." }
```

## Auth

### `POST /api/login`

Teacher or admin. Students do not log in.

Request:

```json
{ "username": "...", "password": "..." }
```

Success `200`:

```json
{
  "role": "teacher",
  "accountId": "teacher-1",
  "username": "...",
  "alias": null,
  "token": "..."
}
```

`role` is `teacher` or `admin`. Wrong password: `401` `invalid_credentials`.

### `POST /api/logout`

Clears the session cookie. `{ "ok": true }`

### `GET /api/me`

Current session identity, or `401` `unauthenticated`.

### `POST /api/teacher/alias`

Teacher only.

```json
{ "alias": "Asha" }
```

## Class session

### `POST /api/teacher/class/start`

Teacher only. Starts or resumes that teacher's class. Optional `{ "alias": "Asha" }`.

### `POST /api/teacher/meeting-code`

Teacher only. Generates the daily meeting code, nine letters with hyphens, reusable for the IST calendar day. Returns:

```json
{
  "meetingCode": "abc-defg-hij",
  "studentJoinPath": "/join/<joinToken>",
  "meeting": {}
}
```

The student join path has no role query parameter. The teacher shares that path with the paired student.

### `GET /api/join/:joinToken`

Public check that a student join link is live. Does not grant a session.

### `POST /api/student/join`

```json
{
  "joinToken": "...",
  "meetingCode": "abc-defg-hij",
  "name": "Ravi",
  "consentAcknowledged": true
}
```

Consent must be `true`. Success sets a student session.

### `GET /api/session`

- Teacher: current class, including focus-loss details and pending sirens.
- Student: current class and participant names. Focus-loss details are omitted.
- Admin: every live or ended in-memory meeting, including focus-loss details.

### `POST /api/session/focus`

Student only. The student client reports class-tab focus. Camera and microphone permission popups, and the screen-share picker, must not be reported as focus loss.

```json
{ "event": "lost", "screenSharing": false }
```

`event` is `lost` or `returned`. After more than 10 seconds unfocused, and only when the student is not screen sharing, the backend logs the focus loss and queues a teacher siren.

### `POST /api/session/siren-ack`

Teacher only. `{ "ids": ["siren_..."] }` clears those pending sirens. An empty list clears all.

### `POST /api/session/end`

Teacher only. Ends the class for everyone and writes a read-only summary.

## LiveKit

### `POST /api/token`

Teacher or joined student. Optional `{ "meetingCode": "abc-defg-hij" }`.

Success `200`:

```json
{
  "token": "<jwt>",
  "livekitUrl": "wss://...",
  "room": "sahanetra-teacher-1-abc-defg-hij",
  "identity": "tch_teacher-1",
  "name": "Asha",
  "role": "teacher",
  "expiresInSeconds": 21600
}
```

The LiveKit API secret stays on the server. Admin does not receive a class token.

## Summaries

Summaries are read-only. `PUT`, `PATCH`, and `DELETE` return `405` `read_only`.

Each focus loss that meets the 10-second rule stores the student name, the focus-loss time, and the siren time. Every timestamp object has `utc`, `ist`, and `london`.

### `GET /api/summaries`

Teacher: that teacher's saved summaries. Admin: all saved summaries.

### `GET /api/summaries/:id`

One summary, with the same access rule.

## Local substitutes

This build stores summaries as JSON files under `backend/.data/summaries/`, in place of S3. Secrets come from environment variables or `backend/.local/secrets/<NAME>`, in place of Parameter Store. Production ECS will later inject the same names. This API does not create AWS resources.
