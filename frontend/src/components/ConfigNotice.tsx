import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BACKEND_TARGET, getHealth } from "@/lib/api";

export function ConfigNotice({
  needLivekit = false,
  needAuth = true,
}: {
  needLivekit?: boolean;
  needAuth?: boolean;
}) {
  const [text, setText] = useState("");

  useEffect(() => {
    getHealth()
      .then((health) => {
        if (needAuth && !health.authConfigured) {
          setText(
            "Teacher and admin login is not configured yet. The classroom server is running, but credentials have not been set.",
          );
          return;
        }
        if (needLivekit && !health.livekitConfigured) {
          setText(
            "LiveKit is not configured yet. Class video stays unavailable until the LiveKit settings are set on the server.",
          );
        }
      })
      .catch(() => {
        setText(
          `The classroom server at ${BACKEND_TARGET} is not reachable from this page.`,
        );
      });
  }, [needAuth, needLivekit]);

  if (!text) return null;
  return (
    <Alert>
      <AlertTitle>Configuration</AlertTitle>
      <AlertDescription>{text}</AlertDescription>
    </Alert>
  );
}
