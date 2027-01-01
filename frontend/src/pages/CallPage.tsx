import "@livekit/components-styles";
import {
  ControlBar,
  GridLayout,
  LiveKitRoom,
  ParticipantTile,
  RoomAudioRenderer,
  useParticipants,
  useRoomContext,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { ConfigNotice } from "@/components/ConfigNotice";
import { QuotaAlert } from "@/components/QuotaAlert";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ackSirens,
  endClass,
  friendlyApiMessage,
  getSession,
  reportFocus,
  requestCallToken,
  type FocusLoss,
  type TokenResult,
} from "@/lib/api";
import { friendlyCallError, FREE_MINUTES_MESSAGE, isQuotaError } from "@/lib/quota";
import { clearSession, readSession } from "@/lib/session";
import { playSiren, stopSiren, unlockSirenAudio } from "@/lib/siren";
import { formatLocalTime } from "@/lib/time";

type ChatLine = { from: string; text: string };

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function ClassRoom({
  role,
  displayName,
}: {
  role: "teacher" | "student";
  displayName: string;
}) {
  const room = useRoomContext();
  const navigate = useNavigate();
  const participants = useParticipants();
  const [connection, setConnection] = useState(room.state);
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false },
  );
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [draft, setDraft] = useState("");
  const [focusNotes, setFocusNotes] = useState<FocusLoss[]>([]);
  const [reaction, setReaction] = useState("");
  const [quotaMessage, setQuotaMessage] = useState("");
  const session = readSession();

  useEffect(() => {
    const sync = () => setConnection(room.state);
    sync();
    room.on("connectionStateChanged", sync);
    return () => {
      room.off("connectionStateChanged", sync);
    };
  }, [room]);

  useEffect(() => {
    const onData = (payload: Uint8Array) => {
      try {
        const message = JSON.parse(decoder.decode(payload)) as Record<string, string>;
        if (message.type === "chat") {
          setChat((current) => [...current, { from: message.from, text: message.text }]);
        }
        if (message.type === "reaction") {
          setReaction(`${message.from}: ${message.emoji}`);
          window.setTimeout(() => setReaction(""), 2500);
        }
      } catch {
        // Ignore malformed data messages.
      }
    };
    room.on("dataReceived", onData);
    return () => {
      room.off("dataReceived", onData);
    };
  }, [room]);

  useEffect(() => {
    if (!session?.token) return;
    const timer = window.setInterval(() => {
      getSession(session.token)
        .then(async (payload) => {
          const meeting = payload?.meeting as Record<string, unknown> | null;
          if (!meeting || meeting.status === "ended") {
            stopSiren();
            room.disconnect();
            clearSession();
            navigate(role === "teacher" ? "/" : `/join/${session.joinToken || ""}`);
            return;
          }
          if (role !== "teacher") return;
          const losses = Array.isArray(meeting.focusLosses)
            ? (meeting.focusLosses as FocusLoss[])
            : [];
          setFocusNotes(losses);
          const pending = Array.isArray(meeting.pendingSirens)
            ? meeting.pendingSirens
            : [];
          const sharing = Boolean(
            (meeting.studentFocus as { screenSharing?: boolean } | undefined)
              ?.screenSharing,
          );
          if (pending.length && !sharing) {
            await playSiren(10_000);
            await ackSirens(session.token);
          }
        })
        .catch(() => undefined);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [navigate, role, room, session?.joinToken, session?.token]);

  useEffect(() => {
    if (role !== "student" || !session?.token) return;
    let ignoreUntil = 0;
    const markIgnore = () => {
      ignoreUntil = Date.now() + 4000;
    };
    const sharing = () => room.localParticipant.isScreenShareEnabled;

    const reportLost = () => {
      if (Date.now() < ignoreUntil || sharing()) {
        void reportFocus(session.token, "returned", sharing()).catch(() => undefined);
        return;
      }
      void reportFocus(session.token, "lost", false).catch(() => undefined);
    };
    const reportReturned = () => {
      void reportFocus(session.token, "returned", sharing()).catch(() => undefined);
    };

    const onVisibility = () => {
      if (document.hidden) reportLost();
      else reportReturned();
    };
    const onBlur = () => reportLost();
    const onFocus = () => {
      if (!document.hidden) reportReturned();
    };

    const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(
      navigator.mediaDevices,
    );
    const originalGetDisplayMedia = navigator.mediaDevices.getDisplayMedia.bind(
      navigator.mediaDevices,
    );
    navigator.mediaDevices.getUserMedia = (constraints) => {
      markIgnore();
      return originalGetUserMedia(constraints);
    };
    navigator.mediaDevices.getDisplayMedia = (constraints) => {
      markIgnore();
      return originalGetDisplayMedia(constraints);
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    const shareTimer = window.setInterval(() => {
      void reportFocus(session.token, document.hidden ? "lost" : "returned", sharing()).catch(
        () => undefined,
      );
    }, 4000);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      window.clearInterval(shareTimer);
      navigator.mediaDevices.getUserMedia = originalGetUserMedia;
      navigator.mediaDevices.getDisplayMedia = originalGetDisplayMedia;
    };
  }, [role, room, session?.token]);

  useEffect(() => {
    const videoStopped =
      participants.length > 0 &&
      tracks.filter((track) => track.source === Track.Source.Camera && track.publication)
        .length === 0;
    if (videoStopped && room.state === "connected") {
      setQuotaMessage(FREE_MINUTES_MESSAGE);
    }
  }, [participants.length, room.state, tracks]);

  async function sendChat(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    const line = { from: displayName, text: draft.trim() };
    await room.localParticipant.publishData(
      encoder.encode(JSON.stringify({ type: "chat", ...line })),
      { reliable: true },
    );
    setChat((current) => [...current, line]);
    setDraft("");
  }

  async function sendReaction(emoji: string) {
    await room.localParticipant.publishData(
      encoder.encode(JSON.stringify({ type: "reaction", from: displayName, emoji })),
      { reliable: true },
    );
    setReaction(`${displayName}: ${emoji}`);
  }

  async function onEndClass() {
    if (!session?.token) return;
    try {
      await endClass(session.token);
    } catch {
      // Leave the room even if the end request fails after the teacher chose End Class.
    }
    stopSiren();
    room.disconnect();
    navigate("/");
  }

  return (
    <div className="sahanetra-call grid min-h-[calc(100vh-73px)] grid-rows-[1fr_auto] bg-forest-dark text-cream">
      <div className="grid gap-3 p-3 lg:grid-cols-[1fr_280px]">
        <div className="grid gap-3">
          {quotaMessage ? <QuotaAlert message={quotaMessage} /> : null}
          {reaction ? (
            <p className="rounded-md bg-gold/20 px-3 py-2 text-sm text-gold">{reaction}</p>
          ) : null}
          <GridLayout tracks={tracks} className="min-h-[420px]">
            <ParticipantTile />
          </GridLayout>
          <p className="text-xs text-cream/70">
            {connection === "connected"
              ? "Connected to the class call."
              : "Connecting to the class call…"}{" "}
            {participants.length} of 4 participants in this class.
          </p>
        </div>
        <aside className="grid gap-3 rounded-lg border border-gold/30 bg-forest p-3">
          <h2 className="font-extrabold text-gold">Chat</h2>
          <div className="grid max-h-56 gap-2 overflow-y-auto text-sm">
            {chat.map((line, index) => (
              <p key={`${line.from}-${index}`}>
                <span className="font-semibold text-gold">{line.from}: </span>
                {line.text}
              </p>
            ))}
          </div>
          <form className="flex gap-2" onSubmit={(event) => void sendChat(event)}>
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="bg-forest-dark text-cream"
            />
            <Button type="submit" variant="gold" size="sm">
              Send
            </Button>
          </form>
          <div className="flex gap-2">
            {["👍", "🎉", "❓"].map((emoji) => (
              <Button
                key={emoji}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void sendReaction(emoji)}
              >
                {emoji}
              </Button>
            ))}
          </div>
          {role === "teacher" ? (
            <div className="grid gap-2">
              <h3 className="font-extrabold text-gold">Focus losses</h3>
              {focusNotes.length ? (
                focusNotes.map((note, index) => (
                  <p key={`${note.studentName}-${index}`} className="text-xs">
                    {note.studentName} left the class tab at{" "}
                    {formatLocalTime(note.focusLostAt)}
                  </p>
                ))
              ) : (
                <p className="text-xs text-cream/70">No student has been away yet.</p>
              )}
              <Button type="button" variant="destructive" onClick={() => void onEndClass()}>
                End Class
              </Button>
            </div>
          ) : null}
        </aside>
      </div>
      <div className="border-t border-gold/30 p-2">
        <ControlBar
          controls={{
            microphone: true,
            camera: true,
            screenShare: true,
            chat: false,
            leave: role !== "teacher",
            settings: false,
          }}
        />
      </div>
      <RoomAudioRenderer />
    </div>
  );
}

export function CallPage() {
  const navigate = useNavigate();
  const [session] = useState(readSession);
  const [token, setToken] = useState<TokenResult | null>(null);
  const [error, setError] = useState("");
  const [configError, setConfigError] = useState(false);
  const [quota, setQuota] = useState(false);

  const role = session?.role === "teacher" || session?.role === "student" ? session.role : null;
  const displayName =
    role === "teacher" ? session?.alias || session?.username || "Teacher" : session?.studentName || "";

  useEffect(() => {
    if (!session || !role) {
      navigate("/");
      return;
    }
    if (role === "student" && !session.consented) {
      navigate(`/join/${session.joinToken || ""}`);
      return;
    }
    if (role === "teacher") {
      void unlockSirenAudio();
    }
    let cancelled = false;
    requestCallToken(session.token, session.meetingCode)
      .then((result) => {
        if (!cancelled) setToken(result);
      })
      .catch((err) => {
        if (cancelled) return;
        const message = friendlyApiMessage(err);
        if (err && typeof err === "object" && "code" in err && err.code === "livekit_not_configured") {
          setConfigError(true);
          setError(message);
          return;
        }
        if (isQuotaError(err)) {
          setQuota(true);
          setError(FREE_MINUTES_MESSAGE);
          return;
        }
        setError(message || friendlyCallError(err, false));
      });
    return () => {
      cancelled = true;
    };
  }, [navigate, role, session]);

  const homeTo = role === "student" ? `/join/${session?.joinToken || ""}` : "/";

  return (
    <div className="min-h-screen">
      <AppHeader homeTo={homeTo} />
      {!token ? (
        <main className="mx-auto grid max-w-xl gap-4 px-4 py-10">
          <ConfigNotice needLivekit />
          {quota || error === FREE_MINUTES_MESSAGE ? (
            <QuotaAlert message={error} />
          ) : configError ? (
            <Alert>
              <AlertTitle>LiveKit is not configured</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : error ? (
            <Alert>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <p>Joining the class…</p>
          )}
          <Button type="button" variant="outline" onClick={() => navigate(homeTo)}>
            Back
          </Button>
        </main>
      ) : (
        <LiveKitRoom
          token={token.token}
          serverUrl={token.livekitUrl}
          connect
          audio
          video
          data-lk-theme="default"
          onError={(err) => {
            setError(friendlyCallError(err, true));
            if (isQuotaError(err) || friendlyCallError(err, true) === FREE_MINUTES_MESSAGE) {
              setQuota(true);
            }
          }}
          onDisconnected={() => {
            stopSiren();
          }}
        >
          {quota ? (
            <div className="p-4">
              <QuotaAlert />
            </div>
          ) : null}
          <ClassRoom
            role={role === "teacher" ? "teacher" : "student"}
            displayName={displayName}
          />
        </LiveKitRoom>
      )}
    </div>
  );
}
