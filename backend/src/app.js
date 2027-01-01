import cookieParser from "cookie-parser";
import express from "express";
import { loadConsentText } from "./consent.js";
import { sendError } from "./http.js";
import { missingLivekitFields } from "./config.js";
import { mintRoomToken } from "./livekit.js";
import { createMeetingRegistry, isMeetingCode } from "./meetings.js";
import { verifyPassword } from "./passwords.js";
import { createSessionToken, readSessionToken, sessionCookieOptions } from "./sessions.js";
import { createSummaryStore } from "./store.js";

function readSession(req, config) {
  const header = req.get("authorization");
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : "";
  const token = bearer || req.cookies?.[config.cookieName];
  return readSessionToken(config.sessionSecret, token);
}

function setSession(res, config, payload) {
  const token = createSessionToken(config.sessionSecret, payload);
  res.cookie(config.cookieName, token, sessionCookieOptions(config.cookieSecure || config.tlsEnabled));
  return token;
}

function findAccount(config, username) {
  const teacher = config.teachers.find((item) => item.username === username);
  if (teacher) return teacher;
  if (config.admin && config.admin.username === username) return config.admin;
  return null;
}

function requireRole(session, roles) {
  return session && roles.includes(session.role);
}

export function createApp(config) {
  const app = express();
  const meetings = createMeetingRegistry(config);
  const summaries = createSummaryStore(config);
  const aliases = new Map();
  let consentText = "";
  try {
    consentText = loadConsentText(config.backendRoot);
  } catch {
    consentText = "";
  }

  app.disable("x-powered-by");
  app.use(express.json({ limit: "32kb" }));
  app.use(cookieParser());
  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (origin && (config.corsOrigins.includes(origin) || origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:"))) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    }
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "sahanetra-backend",
      storage: summaries.kind,
      authConfigured: config.authConfigured,
      livekitConfigured: config.livekitConfigured,
    });
  });

  app.get("/api/consent", (_req, res) => {
    if (!consentText) {
      sendError(res, 500, "consent_unavailable", "Consent text could not be loaded.");
      return;
    }
    res.json({ text: consentText });
  });

  app.post("/api/login", (req, res) => {
    if (!config.authConfigured) {
      sendError(
        res,
        503,
        "auth_not_configured",
        "Teacher and admin credentials are not configured. Set username and password-hash values from Bhuvan. This server does not invent credentials.",
      );
      return;
    }
    const username = typeof req.body?.username === "string" ? req.body.username : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!username || !password) {
      sendError(res, 400, "invalid_request", "username and password are required.");
      return;
    }
    const account = findAccount(config, username);
    if (!account || !verifyPassword(password, account.passwordHash)) {
      sendError(res, 401, "invalid_credentials", "Username or password is incorrect.");
      return;
    }
    const payload = {
      role: account.role,
      accountId: account.id,
      username: account.username,
    };
    const token = setSession(res, config, payload);
    res.json({
      role: account.role,
      accountId: account.id,
      username: account.username,
      alias: aliases.get(account.id) || null,
      token,
    });
  });

  app.post("/api/logout", (req, res) => {
    res.clearCookie(config.cookieName, sessionCookieOptions(config.cookieSecure || config.tlsEnabled));
    res.json({ ok: true });
  });

  app.get("/api/me", (req, res) => {
    const session = readSession(req, config);
    if (!session) {
      sendError(res, 401, "unauthenticated", "Sign in or join the class first.");
      return;
    }
    res.json({
      role: session.role,
      accountId: session.accountId ?? null,
      username: session.username ?? null,
      alias: session.accountId ? aliases.get(session.accountId) || null : null,
      name: session.name ?? null,
      meetingId: session.meetingId ?? null,
    });
  });

  app.post("/api/teacher/alias", (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["teacher"])) {
      sendError(res, 401, "unauthenticated", "Teacher login is required.");
      return;
    }
    const alias = typeof req.body?.alias === "string" ? req.body.alias : "";
    aliases.set(session.accountId, alias);
    meetings.setAlias(session.accountId, alias);
    res.json({ alias });
  });

  app.post("/api/teacher/class/start", (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["teacher"])) {
      sendError(res, 401, "unauthenticated", "Teacher login is required.");
      return;
    }
    const alias = aliases.get(session.accountId) || (typeof req.body?.alias === "string" ? req.body.alias : "");
    if (alias) {
      aliases.set(session.accountId, alias);
    }
    const meeting = meetings.startClass(
      { id: session.accountId, username: session.username, alias },
      alias,
    );
    res.json({ meeting: meetings.publicMeeting(meeting, session) });
  });

  app.post("/api/teacher/meeting-code", (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["teacher"])) {
      sendError(res, 401, "unauthenticated", "Teacher login is required.");
      return;
    }
    const result = meetings.generateDailyCode(session.accountId);
    if (result.error) {
      sendError(res, 409, result.error, "Start the class before generating a meeting code.");
      return;
    }
    res.json({
      meetingCode: result.meeting.meetingCode,
      studentJoinPath: `/join/${result.meeting.joinToken}`,
      meeting: meetings.publicMeeting(result.meeting, session),
    });
  });

  app.get("/api/join/:joinToken", (req, res) => {
    const meeting = meetings.findJoin(req.params.joinToken);
    if (!meeting || meeting.status !== "live") {
      sendError(res, 404, "join_link_invalid", "This student join link is not valid.");
      return;
    }
    res.json({
      teacherAlias: meeting.teacherAlias,
      meetingReady: Boolean(meeting.meetingCode),
      consentRequired: true,
    });
  });

  app.post("/api/student/join", (req, res) => {
    const joinToken = typeof req.body?.joinToken === "string" ? req.body.joinToken : "";
    const meetingCode = typeof req.body?.meetingCode === "string" ? req.body.meetingCode : "";
    const name = typeof req.body?.name === "string" ? req.body.name : "";
    const consentAcknowledged = req.body?.consentAcknowledged === true;
    if (!joinToken || !meetingCode) {
      sendError(res, 400, "invalid_request", "joinToken and meetingCode are required.");
      return;
    }
    if (!consentAcknowledged) {
      sendError(res, 403, "consent_required", "The student must acknowledge the consent notice before joining.");
      return;
    }
    if (!isMeetingCode(meetingCode)) {
      sendError(res, 400, "invalid_meeting_code", "Meeting code format is invalid.");
      return;
    }
    const meeting = meetings.findJoin(joinToken);
    if (!meeting || meeting.status !== "live" || meeting.meetingCode !== meetingCode) {
      sendError(res, 404, "join_link_invalid", "This student join link or meeting code is not valid.");
      return;
    }
    const joined = meetings.joinStudent(meeting, name);
    if (joined.error) {
      sendError(res, 409, joined.error, "The class is not available to join.");
      return;
    }
    const payload = {
      role: "student",
      meetingId: meeting.id,
      teacherId: meeting.teacherId,
      participantId: joined.student.id,
      name,
      joinToken,
    };
    const token = setSession(res, config, payload);
    res.json({
      role: "student",
      name,
      meeting: meetings.publicMeeting(meeting, payload),
      token,
    });
  });

  app.get("/api/session", (req, res) => {
    const session = readSession(req, config);
    if (!session) {
      sendError(res, 401, "unauthenticated", "Sign in or join the class first.");
      return;
    }
    if (session.role === "admin") {
      res.json({
        role: "admin",
        meetings: meetings.listMeetings().map((meeting) => meetings.publicMeeting(meeting, session)),
      });
      return;
    }
    if (session.role === "teacher") {
      const meeting = meetings.getByTeacher(session.accountId);
      res.json({
        role: "teacher",
        alias: aliases.get(session.accountId) || null,
        meeting: meeting ? meetings.publicMeeting(meeting, session) : null,
      });
      return;
    }
    if (session.role === "student") {
      const meeting = meetings.getById(session.meetingId);
      if (!meeting) {
        sendError(res, 404, "session_not_found", "This class session is no longer available.");
        return;
      }
      res.json({
        role: "student",
        name: session.name,
        meeting: meetings.publicMeeting(meeting, session),
      });
      return;
    }
    sendError(res, 403, "forbidden", "This role cannot read session data.");
  });

  app.post("/api/session/focus", (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["student"])) {
      sendError(res, 401, "unauthenticated", "A joined student session is required.");
      return;
    }
    const meeting = meetings.getById(session.meetingId);
    const event = req.body?.event;
    if (typeof req.body?.screenSharing === "boolean") {
      meetings.markScreenShare(meeting, req.body.screenSharing);
    }
    let result;
    if (event === "lost") {
      result = meetings.reportFocusLost(meeting);
    } else if (event === "returned") {
      result = meetings.reportFocusReturned(meeting);
    } else if (typeof req.body?.screenSharing === "boolean") {
      result = { meeting };
    } else {
      sendError(res, 400, "invalid_request", "event must be lost or returned.");
      return;
    }
    if (result.error) {
      sendError(res, 409, result.error, "No live student session is available.");
      return;
    }
    res.json({ ok: true, ignored: result.ignored ?? null });
  });

  app.post("/api/session/siren-ack", (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["teacher"])) {
      sendError(res, 401, "unauthenticated", "Teacher login is required.");
      return;
    }
    const meeting = meetings.getByTeacher(session.accountId);
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
    meetings.ackSirens(meeting, ids);
    res.json({ meeting: meeting ? meetings.publicMeeting(meeting, session) : null });
  });

  app.post("/api/session/end", async (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["teacher"])) {
      sendError(res, 403, "forbidden", "Only the teacher can end the class.");
      return;
    }
    const ended = meetings.endClass(session.accountId);
    if (ended.error) {
      sendError(res, 409, ended.error, "There is no live class to end.");
      return;
    }
    const summary = meetings.summaryFromMeeting(ended.meeting);
    await summaries.putJson(`${summary.teacherId}/${summary.id}.json`, summary);
    res.json({ summary });
  });

  app.post("/api/token", async (req, res) => {
    const missingLivekit = missingLivekitFields(config);
    if (missingLivekit.length > 0) {
      sendError(
        res,
        503,
        "livekit_not_configured",
        "LiveKit is not configured. Set LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET. Token requests cannot succeed until those values are present.",
        { missing: missingLivekit },
      );
      return;
    }
    const session = readSession(req, config);
    if (!session || (session.role !== "teacher" && session.role !== "student")) {
      sendError(res, 401, "unauthenticated", "A teacher session or a joined student session is required.");
      return;
    }
    const meetingCode = typeof req.body?.meetingCode === "string" ? req.body.meetingCode : "";
    let meeting = null;
    if (session.role === "teacher") {
      meeting = meetings.getByTeacher(session.accountId);
      if (meetingCode && meeting?.meetingCode && meeting.meetingCode !== meetingCode) {
        sendError(res, 403, "meeting_mismatch", "This meeting code does not belong to the signed-in teacher.");
        return;
      }
    } else {
      meeting = meetings.getById(session.meetingId);
      if (meetingCode && meeting?.meetingCode !== meetingCode) {
        sendError(res, 403, "meeting_mismatch", "This meeting code does not match the student join.");
        return;
      }
    }
    if (!meeting || meeting.status !== "live" || !meeting.meetingCode || !meeting.livekitRoom) {
      sendError(res, 409, "class_not_ready", "The class is not ready for a LiveKit token.");
      return;
    }
    if (session.role === "teacher" && !aliases.get(session.accountId) && !meeting.teacherAlias) {
      sendError(res, 409, "alias_required", "The teacher must enter an alias before joining the call.");
      return;
    }
    try {
      const minted = await mintRoomToken(config, {
        identity: session.role === "teacher" ? `tch_${session.accountId}` : session.participantId,
        name: session.role === "teacher" ? meeting.teacherAlias || aliases.get(session.accountId) : session.name,
        room: meeting.livekitRoom,
        role: session.role,
      });
      res.json(minted);
    } catch (error) {
      if (error.code === "livekit_not_configured") {
        sendError(
          res,
          503,
          "livekit_not_configured",
          "LiveKit is not configured. Set LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET. Token requests cannot succeed until those values are present.",
          { missing: error.missing },
        );
        return;
      }
      sendError(res, 500, "token_failed", "The LiveKit token could not be created.");
    }
  });

  app.get("/api/summaries", async (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["teacher", "admin"])) {
      sendError(res, 401, "unauthenticated", "Teacher or admin login is required.");
      return;
    }
    const prefix = session.role === "teacher" ? `${session.accountId}/` : "";
    const records = await summaries.listJson(prefix);
    res.json({ summaries: records });
  });

  app.get("/api/summaries/:id", async (req, res) => {
    const session = readSession(req, config);
    if (!requireRole(session, ["teacher", "admin"])) {
      sendError(res, 401, "unauthenticated", "Teacher or admin login is required.");
      return;
    }
    const records = await summaries.listJson(session.role === "teacher" ? `${session.accountId}/` : "");
    const summary = records.find((item) => item.id === req.params.id);
    if (!summary) {
      sendError(res, 404, "summary_not_found", "No saved summary matches that id.");
      return;
    }
    if (session.role === "teacher" && summary.teacherId !== session.accountId) {
      sendError(res, 403, "forbidden", "A teacher can read only that teacher's saved summaries.");
      return;
    }
    res.json({ summary });
  });

  app.all("/api/summaries/:id", (req, res) => {
    if (req.method === "GET") {
      return;
    }
    sendError(res, 405, "read_only", "Saved summaries cannot be edited or deleted.");
  });

  app.use((req, res) => {
    sendError(res, 404, "not_found", "No API route matches this request.");
  });

  return app;
}
