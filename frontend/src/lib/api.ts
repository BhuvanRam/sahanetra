export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "";

export const BACKEND_TARGET =
  "https://windsor-feelings-educated-michigan.trycloudflare.com";

export type Role = "teacher" | "student" | "admin";

export type Stamp = {
  utc: string;
  ist: string;
  london: string;
};

export type Health = {
  ok: boolean;
  authConfigured: boolean;
  livekitConfigured: boolean;
};

export type LoginResult = {
  token: string;
  role: "teacher" | "admin";
  accountId: string;
  username: string;
  alias: string | null;
};

export type FocusLoss = {
  studentName: string;
  focusLostAt: Stamp | string;
  sirenAt: Stamp | string | null;
};

export type PendingSiren = {
  id: string;
  studentName: string;
  sirenAt: Stamp | string;
};

export type MeetingView = {
  id: string;
  teacherAlias: string;
  status: string;
  meetingCode: string | null;
  studentJoinPath: string | null;
  startedAt: Stamp | string | null;
  endedAt: Stamp | string | null;
  participants: { id: string; role: string; name: string }[];
  focusLosses?: FocusLoss[];
  pendingSirens?: PendingSiren[];
  studentFocus?: {
    name: string;
    status: string;
    screenSharing: boolean;
  } | null;
};

export type TokenResult = {
  token: string;
  livekitUrl: string;
  room: string;
  identity: string;
  name: string;
  role: Role;
};

export type Summary = {
  id: string;
  meetingCode: string;
  teacherName: string;
  studentName: string | null;
  startedAt: Stamp | string | null;
  endedAt: Stamp | string | null;
  focusLosses: FocusLoss[];
};

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "request_failed") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

export function friendlyApiMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.code === "auth_not_configured") {
      return "Teacher and admin login is not configured yet. Credentials have not been set on the classroom server.";
    }
    if (error.code === "livekit_not_configured") {
      return "LiveKit is not configured yet. The class video cannot start until LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET are set on the server.";
    }
    if (error.status === 0) {
      return `The classroom server at ${BACKEND_TARGET} is not reachable from this page.`;
    }
    return error.message;
  }
  return "The classroom request failed.";
}

async function request(path: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      `The classroom server at ${BACKEND_TARGET} is not reachable from this page.`,
      0,
      "unreachable",
    );
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const record = asRecord(payload);
    throw new ApiError(
      readString(record?.message) ||
        readString(record?.error) ||
        `Request failed (${response.status}).`,
      response.status,
      readString(record?.error) || "request_failed",
    );
  }

  return payload;
}

export async function getHealth() {
  const payload = asRecord(await request("/api/health")) ?? {};
  return {
    ok: payload.ok === true,
    authConfigured: payload.authConfigured === true,
    livekitConfigured: payload.livekitConfigured === true,
  } satisfies Health;
}

export async function getConsentText() {
  const payload = asRecord(await request("/api/consent"));
  return readString(payload?.text) || "";
}

export async function login(username: string, password: string) {
  const payload = asRecord(
    await request("/api/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  );
  const token = readString(payload?.token);
  const role = readString(payload?.role);
  if (!token || (role !== "teacher" && role !== "admin")) {
    throw new ApiError("Login succeeded but the session was incomplete.", 500);
  }
  return {
    token,
    role,
    accountId: readString(payload?.accountId) || "",
    username: readString(payload?.username) || username,
    alias: readString(payload?.alias) || null,
  } satisfies LoginResult;
}

export async function logout(token?: string) {
  try {
    await request("/api/logout", { method: "POST" }, token);
  } catch {
    // Local session is cleared even if the server is unreachable.
  }
}

export async function saveAlias(token: string, alias: string) {
  await request(
    "/api/teacher/alias",
    { method: "POST", body: JSON.stringify({ alias }) },
    token,
  );
}

export async function startClass(token: string, alias?: string) {
  const payload = asRecord(
    await request(
      "/api/teacher/class/start",
      { method: "POST", body: JSON.stringify(alias ? { alias } : {}) },
      token,
    ),
  );
  return payload?.meeting ?? null;
}

export async function generateMeetingCode(token: string) {
  const payload = asRecord(
    await request("/api/teacher/meeting-code", { method: "POST" }, token),
  );
  const meetingCode = readString(payload?.meetingCode);
  const studentJoinPath = readString(payload?.studentJoinPath);
  if (!meetingCode || !studentJoinPath) {
    throw new ApiError("The server did not return a meeting code.", 500);
  }
  return { meetingCode, studentJoinPath };
}

export async function checkJoinLink(joinToken: string) {
  return asRecord(await request(`/api/join/${encodeURIComponent(joinToken)}`));
}

export async function joinStudent(input: {
  joinToken: string;
  meetingCode: string;
  name: string;
  consentAcknowledged: boolean;
}) {
  const payload = asRecord(
    await request("/api/student/join", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  );
  const token = readString(payload?.token);
  if (!token) {
    throw new ApiError("Join succeeded but no student session was returned.", 500);
  }
  const meeting = asRecord(payload?.meeting);
  return {
    token,
    name: readString(payload?.name) || input.name,
    meetingCode: readString(meeting?.meetingCode) || input.meetingCode,
  };
}

export async function getSession(token: string) {
  return asRecord(await request("/api/session", { method: "GET" }, token));
}

export async function reportFocus(
  token: string,
  event: "lost" | "returned",
  screenSharing: boolean,
) {
  await request(
    "/api/session/focus",
    {
      method: "POST",
      body: JSON.stringify({ event, screenSharing }),
    },
    token,
  );
}

export async function ackSirens(token: string) {
  await request(
    "/api/session/siren-ack",
    { method: "POST", body: JSON.stringify({ ids: [] }) },
    token,
  );
}

export async function endClass(token: string) {
  await request("/api/session/end", { method: "POST" }, token);
}

export async function requestCallToken(token: string, meetingCode?: string) {
  const payload = asRecord(
    await request(
      "/api/token",
      {
        method: "POST",
        body: JSON.stringify(meetingCode ? { meetingCode } : {}),
      },
      token,
    ),
  );
  const jwt = readString(payload?.token);
  const livekitUrl = readString(payload?.livekitUrl);
  if (!jwt || !livekitUrl) {
    throw new ApiError("The server did not return a LiveKit token.", 500);
  }
  const role = readString(payload?.role);
  return {
    token: jwt,
    livekitUrl,
    room: readString(payload?.room) || "",
    identity: readString(payload?.identity) || "",
    name: readString(payload?.name) || "",
    role: role === "student" || role === "admin" ? role : "teacher",
  } satisfies TokenResult;
}

function parseStamp(value: unknown): Stamp | string | null {
  if (typeof value === "string") return value;
  const record = asRecord(value);
  if (record && typeof record.utc === "string") {
    return {
      utc: record.utc,
      ist: typeof record.ist === "string" ? record.ist : record.utc,
      london: typeof record.london === "string" ? record.london : record.utc,
    };
  }
  return null;
}

function parseFocusLoss(value: unknown): FocusLoss | null {
  const record = asRecord(value);
  if (!record) return null;
  const studentName = readString(record.studentName);
  const focusLostAt = parseStamp(record.focusLostAt);
  if (!studentName || !focusLostAt) return null;
  return {
    studentName,
    focusLostAt,
    sirenAt: parseStamp(record.sirenAt),
  };
}

export async function listSummaries(token: string): Promise<Summary[]> {
  const payload = asRecord(await request("/api/summaries", { method: "GET" }, token));
  const list = Array.isArray(payload?.summaries) ? payload.summaries : [];
  return list.flatMap((item, index) => {
    const record = asRecord(item);
    if (!record) return [];
    const events = Array.isArray(record.focusLosses) ? record.focusLosses : [];
    return [
      {
        id: readString(record.id) || `summary-${index}`,
        meetingCode: readString(record.meetingCode) || "Unknown code",
        teacherName:
          readString(record.teacherAlias) ||
          readString(record.teacherUsername) ||
          "Teacher",
        studentName: readString(record.studentName) || null,
        startedAt: parseStamp(record.startedAt),
        endedAt: parseStamp(record.endedAt),
        focusLosses: events
          .map(parseFocusLoss)
          .filter((event): event is FocusLoss => event !== null),
      },
    ];
  });
}
