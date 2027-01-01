import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { ConfigNotice } from "@/components/ConfigNotice";
import { SummaryCharts } from "@/components/SummaryCharts";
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
import { friendlyApiMessage, listSummaries, login, logout, type Summary } from "@/lib/api";
import { clearSession, readSession, writeSession } from "@/lib/session";
import { formatLocalTime } from "@/lib/time";

export function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await login(username, password);
      if (result.role !== "admin") {
        setError("This account is not the admin account.");
        return;
      }
      writeSession({
        role: "admin",
        token: result.token,
        username: result.username,
      });
      navigate("/admin/summaries");
    } catch (err) {
      setError(friendlyApiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <AppHeader homeTo="/admin" />
      <main className="mx-auto grid max-w-md gap-4 px-4 py-10">
        <ConfigNotice />
        <Card>
          <CardHeader>
            <CardTitle>Admin login</CardTitle>
            <CardDescription>
              One admin account. Summaries are read-only. There is no End Class button.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={(event) => void onSubmit(event)}>
              <div className="grid gap-2">
                <Label htmlFor="admin-username">Username</Label>
                <Input
                  id="admin-username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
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
              <Link className="text-sm text-gold underline" to="/">
                Teacher login
              </Link>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export function SummariesPage({ role }: { role: "teacher" | "admin" }) {
  const navigate = useNavigate();
  const session = readSession();
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session?.token || session.role !== role) {
      navigate(role === "admin" ? "/admin" : "/");
      return;
    }
    listSummaries(session.token)
      .then(setSummaries)
      .catch((err) => setError(friendlyApiMessage(err)));
  }, [navigate, role, session?.role, session?.token]);

  return (
    <div className="min-h-screen">
      <AppHeader
        homeTo={role === "admin" ? "/admin/summaries" : "/"}
        actions={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              void logout(session?.token);
              clearSession();
              navigate(role === "admin" ? "/admin" : "/");
            }}
          >
            Sign out
          </Button>
        }
      />
      <main className="mx-auto grid max-w-5xl gap-4 px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>
              {role === "admin" ? "All saved summaries" : "Saved summaries"}
            </CardTitle>
            <CardDescription>
              Read-only. Timestamps use this browser&apos;s time zone. Summaries cannot
              be edited or deleted here.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {error ? (
              <Alert>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}
            <SummaryCharts summaries={summaries} />
            <div className="grid gap-3">
              {summaries.map((summary) => (
                <article
                  key={summary.id}
                  className="rounded-lg border border-gold/30 p-4"
                >
                  <h3 className="font-extrabold text-forest dark:text-gold">
                    {summary.meetingCode}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {summary.teacherName}
                    {summary.studentName ? ` · ${summary.studentName}` : ""} · started{" "}
                    {formatLocalTime(summary.startedAt)} · ended{" "}
                    {formatLocalTime(summary.endedAt)}
                  </p>
                  <ul className="mt-2 grid gap-1 text-sm">
                    {summary.focusLosses.map((event, index) => (
                      <li key={`${summary.id}-${index}`}>
                        {event.studentName}: focus lost {formatLocalTime(event.focusLostAt)}
                        {event.sirenAt
                          ? ` · siren ${formatLocalTime(event.sirenAt)}`
                          : ""}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
