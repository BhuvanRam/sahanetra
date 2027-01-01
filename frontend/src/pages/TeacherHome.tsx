import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { ConfigNotice } from "@/components/ConfigNotice";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  friendlyApiMessage,
  generateMeetingCode,
  getSession,
  login,
  logout,
  saveAlias,
  startClass,
} from "@/lib/api";
import { studentJoinUrl } from "@/lib/meeting";
import { clearSession, patchSession, readSession, writeSession, type Session } from "@/lib/session";

export function TeacherHome() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(readSession);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [alias, setAlias] = useState(session?.alias ?? "");
  const [code, setCode] = useState(session?.meetingCode ?? "");
  const [joinPath, setJoinPath] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const current = readSession();
    if (current?.role !== "teacher" || !current.token) return;
    getSession(current.token)
      .then((payload) => {
        const meeting = payload?.meeting as Record<string, unknown> | null;
        if (!meeting) return;
        if (typeof meeting.meetingCode === "string") {
          setCode(meeting.meetingCode);
          patchSession({ meetingCode: meeting.meetingCode });
        }
        if (typeof meeting.studentJoinPath === "string") {
          setJoinPath(meeting.studentJoinPath);
        }
        if (typeof payload?.alias === "string" && payload.alias) {
          setAlias(payload.alias);
          patchSession({ alias: payload.alias });
        }
      })
      .catch(() => undefined);
  }, []);

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await login(username, password);
      if (result.role !== "teacher") {
        setError("This account is not a teacher account. Use admin login.");
        return;
      }
      const next: Session = {
        role: "teacher",
        token: result.token,
        username: result.username,
        alias: result.alias || undefined,
      };
      writeSession(next);
      setSession(next);
      if (result.alias) setAlias(result.alias);
    } catch (err) {
      setError(friendlyApiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function onAlias(event: FormEvent) {
    event.preventDefault();
    if (!session?.token) return;
    setBusy(true);
    setError("");
    try {
      await saveAlias(session.token, alias);
      await startClass(session.token, alias);
      const next = { ...session, alias };
      writeSession(next);
      setSession(next);
    } catch (err) {
      setError(friendlyApiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function onGenerate() {
    if (!session?.token) return;
    setBusy(true);
    setError("");
    try {
      await startClass(session.token, session.alias || alias);
      const meeting = await generateMeetingCode(session.token);
      setCode(meeting.meetingCode);
      setJoinPath(meeting.studentJoinPath);
      const next = { ...session, meetingCode: meeting.meetingCode };
      writeSession(next);
      setSession(next);
    } catch (err) {
      setError(friendlyApiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    await logout(session?.token);
    clearSession();
    setSession(null);
    setCode("");
    setJoinPath("");
  }

  if (!session || session.role !== "teacher" || !session.token) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-10">
          <ConfigNotice />
          <Card>
            <CardHeader>
              <CardTitle>Teacher login</CardTitle>
              <CardDescription>
                Sign in with the teacher account provided for this class.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4" onSubmit={onLogin}>
                <div className="grid gap-2">
                  <Label htmlFor="teacher-username">Username</Label>
                  <Input
                    id="teacher-username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="teacher-password">Password</Label>
                  <Input
                    id="teacher-password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                {error ? (
                  <Alert>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : null}
                <Button type="submit" disabled={busy}>
                  {busy ? "Signing in…" : "Sign in"}
                </Button>
                <p className="text-sm text-muted-foreground">
                  Admin?{" "}
                  <Link className="text-gold underline" to="/admin">
                    Open admin login
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const joinUrl = joinPath ? studentJoinUrl(joinPath) : "";

  return (
    <div className="min-h-screen">
      <AppHeader
        actions={
          <Button type="button" variant="ghost" size="sm" onClick={() => void onLogout()}>
            Sign out
          </Button>
        }
      />
      <main className="mx-auto grid max-w-3xl gap-4 px-4 py-8">
        <ConfigNotice needLivekit />
        <Card>
          <CardHeader>
            <CardTitle>Class landing</CardTitle>
            <CardDescription>
              Enter an alias, start the class, generate today&apos;s meeting code, and
              share the student join link. Students do not use this page.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <form className="grid gap-3" onSubmit={onAlias}>
              <Label htmlFor="alias">Display name</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="alias"
                  value={alias}
                  onChange={(event) => setAlias(event.target.value)}
                  required
                />
                <Button type="submit" disabled={busy}>
                  Save alias and start class
                </Button>
              </div>
            </form>

            <div className="grid gap-3">
              <Button type="button" onClick={() => void onGenerate()} disabled={busy || !session.alias}>
                Generate daily meeting code
              </Button>
              {code ? (
                <div className="grid gap-2 rounded-lg border border-gold/40 p-4">
                  <p className="text-sm text-muted-foreground">Meeting code</p>
                  <p className="font-mono text-2xl font-extrabold tracking-wide text-forest dark:text-gold">
                    {code}
                  </p>
                  <p className="text-sm text-muted-foreground">Student join link</p>
                  <p className="break-all text-sm">{joinUrl}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={async () => {
                        await navigator.clipboard.writeText(joinUrl);
                        setCopied(true);
                      }}
                    >
                      {copied ? "Copied" : "Copy student link"}
                    </Button>
                    <Button
                      type="button"
                      variant="gold"
                      disabled={!session.alias}
                      onClick={() => navigate("/class")}
                    >
                      Start or rejoin class
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <Button type="button" variant="outline" asChild>
              <Link to="/summaries">Read saved summaries</Link>
            </Button>
            {error ? (
              <Alert>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
