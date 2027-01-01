import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkJoinLink, friendlyApiMessage, getConsentText, joinStudent } from "@/lib/api";
import { CONSENT_PARAGRAPHS, CONSENT_TITLE } from "@/lib/consent";
import { normalizeMeetingCode } from "@/lib/meeting";
import { writeSession } from "@/lib/session";

export function StudentJoin() {
  const { joinToken = "" } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [meetingCode, setMeetingCode] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [consentText, setConsentText] = useState(CONSENT_PARAGRAPHS.join("\n\n"));
  const [linkError, setLinkError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    checkJoinLink(joinToken).catch((err) => setLinkError(friendlyApiMessage(err)));
    getConsentText()
      .then((text) => {
        if (text) setConsentText(text.replace(/^#\s+/gm, "").trim());
      })
      .catch(() => undefined);
  }, [joinToken]);

  async function onJoin(event: FormEvent) {
    event.preventDefault();
    if (!acknowledged) {
      setError("Acknowledge the notice before joining.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await joinStudent({
        joinToken,
        meetingCode: normalizeMeetingCode(meetingCode),
        name,
        consentAcknowledged: true,
      });
      writeSession({
        role: "student",
        token: result.token,
        studentName: result.name,
        meetingCode: result.meetingCode,
        joinToken,
        consented: true,
      });
      navigate("/class");
    } catch (err) {
      setError(friendlyApiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <AppHeader homeTo={`/join/${encodeURIComponent(joinToken)}`} />
      <main className="mx-auto grid max-w-2xl gap-4 px-4 py-8">
        <ConfigNotice needAuth={false} needLivekit />
        <Card>
          <CardHeader>
            <CardTitle>{CONSENT_TITLE}</CardTitle>
            <CardDescription>
              Students join only from the link the teacher shares. Enter the meeting
              code, your name, and acknowledge the notice.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={(event) => void onJoin(event)}>
              <div className="whitespace-pre-wrap rounded-lg border border-gold/30 bg-cream/60 p-4 text-sm leading-relaxed dark:bg-muted">
                {consentText}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="meeting-code">Meeting code</Label>
                <Input
                  id="meeting-code"
                  value={meetingCode}
                  onChange={(event) => setMeetingCode(event.target.value)}
                  placeholder="abc-defg-hij"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="student-name">Your name</Label>
                <Input
                  id="student-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
              <label className="flex items-start gap-2 text-sm">
                <Checkbox
                  checked={acknowledged}
                  onCheckedChange={(value) => setAcknowledged(value === true)}
                />
                <span>I have read this notice and I acknowledge it.</span>
              </label>
              {linkError || error ? (
                <Alert>
                  <AlertDescription>{error || linkError}</AlertDescription>
                </Alert>
              ) : null}
              <Button type="submit" disabled={!joinToken || busy}>
                {busy ? "Joining…" : "Join class"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
