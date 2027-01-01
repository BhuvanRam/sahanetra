import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { hashPassword } from "../src/passwords.js";

function listen(app) {
  const server = createServer(app);
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

async function json(base, path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.headers || {}),
    },
  });
  const body = await response.json();
  return { response, body };
}

describe("unconfigured local server", () => {
  let server;
  let base;

  before(async () => {
    const config = loadConfig({
      env: {},
      secretsDir: mkdtempSync(join(tmpdir(), "sahanetra-secrets-")),
      dataDir: mkdtempSync(join(tmpdir(), "sahanetra-data-")),
      port: 0,
    });
    ({ server, base } = await listen(createApp(config)));
  });

  after(() => server.close());

  test("health starts without credentials or LiveKit keys", async () => {
    const { response, body } = await json(base, "/api/health");
    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.authConfigured, false);
    assert.equal(body.livekitConfigured, false);
  });

  test("login reports missing credentials instead of inventing them", async () => {
    const { response, body } = await json(base, "/api/login", {
      method: "POST",
      body: JSON.stringify({ username: "anyone", password: "anything" }),
    });
    assert.equal(response.status, 503);
    assert.equal(body.error, "auth_not_configured");
  });
});

describe("configured local API", () => {
  let server;
  let base;
  const teacherPassword = "teacher-pass";
  const adminPassword = "Admin-Pass-12!";

  before(async () => {
    const config = loadConfig({
      env: {
        TEACHER1_USERNAME: "teacher-one",
        TEACHER1_PASSWORD_HASH: hashPassword(teacherPassword),
        TEACHER2_USERNAME: "teacher-two",
        TEACHER2_PASSWORD_HASH: hashPassword("teacher-two-pass"),
        ADMIN_USERNAME: "admin",
        ADMIN_PASSWORD_HASH: hashPassword(adminPassword),
        SESSION_SECRET: "test-session-secret",
      },
      secretsDir: mkdtempSync(join(tmpdir(), "sahanetra-secrets-")),
      dataDir: mkdtempSync(join(tmpdir(), "sahanetra-data-")),
    });
    ({ server, base } = await listen(createApp(config)));
  });

  after(() => server.close());

  test("teacher login, class start, student join, summary read, and LiveKit config error", async () => {
    const login = await json(base, "/api/login", {
      method: "POST",
      body: JSON.stringify({ username: "teacher-one", password: teacherPassword }),
    });
    assert.equal(login.response.status, 200);
    assert.equal(login.body.role, "teacher");
    const teacherAuth = { authorization: `Bearer ${login.body.token}` };

    const alias = await json(base, "/api/teacher/alias", {
      method: "POST",
      headers: teacherAuth,
      body: JSON.stringify({ alias: "Asha" }),
    });
    assert.equal(alias.response.status, 200);

    const started = await json(base, "/api/teacher/class/start", {
      method: "POST",
      headers: teacherAuth,
      body: JSON.stringify({}),
    });
    assert.equal(started.response.status, 200);

    const code = await json(base, "/api/teacher/meeting-code", {
      method: "POST",
      headers: teacherAuth,
      body: JSON.stringify({}),
    });
    assert.equal(code.response.status, 200);
    assert.match(code.body.meetingCode, /^[a-z]{3}-[a-z]{4}-[a-z]{3}$/);
    assert.match(code.body.studentJoinPath, /^\/join\//);
    assert.equal(code.body.studentJoinPath.includes("role="), false);

    const joinToken = code.body.studentJoinPath.slice("/join/".length);
    const consentDenied = await json(base, "/api/student/join", {
      method: "POST",
      body: JSON.stringify({
        joinToken,
        meetingCode: code.body.meetingCode,
        name: "Ravi",
        consentAcknowledged: false,
      }),
    });
    assert.equal(consentDenied.response.status, 403);

    const joined = await json(base, "/api/student/join", {
      method: "POST",
      body: JSON.stringify({
        joinToken,
        meetingCode: code.body.meetingCode,
        name: "Ravi",
        consentAcknowledged: true,
      }),
    });
    assert.equal(joined.response.status, 200);
    const studentAuth = { authorization: `Bearer ${joined.body.token}` };

    const studentSession = await json(base, "/api/session", { headers: studentAuth });
    assert.equal(studentSession.response.status, 200);
    assert.equal(studentSession.body.meeting.focusLosses, undefined);

    const token = await json(base, "/api/token", {
      method: "POST",
      headers: teacherAuth,
      body: JSON.stringify({ meetingCode: code.body.meetingCode }),
    });
    assert.equal(token.response.status, 503);
    assert.equal(token.body.error, "livekit_not_configured");

    const ended = await json(base, "/api/session/end", {
      method: "POST",
      headers: teacherAuth,
      body: JSON.stringify({}),
    });
    assert.equal(ended.response.status, 200);
    assert.equal(ended.body.summary.studentName, "Ravi");

    const teacherSummaries = await json(base, "/api/summaries", { headers: teacherAuth });
    assert.equal(teacherSummaries.body.summaries.length, 1);

    const studentSummaries = await json(base, "/api/summaries", { headers: studentAuth });
    assert.equal(studentSummaries.response.status, 401);

    const adminLogin = await json(base, "/api/login", {
      method: "POST",
      body: JSON.stringify({ username: "admin", password: adminPassword }),
    });
    const adminSummaries = await json(base, "/api/summaries", {
      headers: { authorization: `Bearer ${adminLogin.body.token}` },
    });
    assert.equal(adminSummaries.body.summaries.length, 1);

    const mutate = await fetch(`${base}/api/summaries/${ended.body.summary.id}`, {
      method: "DELETE",
      headers: teacherAuth,
    });
    assert.equal(mutate.status, 405);
  });
});
