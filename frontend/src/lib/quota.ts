export const FREE_MINUTES_MESSAGE =
  "The free video minutes for this month have been used up. Video resumes when the monthly allowance resets, or after upgrading to a paid plan.";

const QUOTA_HINTS = [
  "quota",
  "participant minutes",
  "free minutes",
  "limit exceeded",
  "resource exhausted",
  "monthly allowance",
];

export function isPermissionError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const name = error instanceof Error ? error.name : "";
  return (
    name === "NotAllowedError" ||
    name === "NotFoundError" ||
    /permission|not allowed|denied|devices not found/i.test(message)
  );
}

export function isQuotaError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return QUOTA_HINTS.some((hint) => message.toLowerCase().includes(hint));
}

export function friendlyCallError(error: unknown, videoStopped: boolean) {
  if (isPermissionError(error)) {
    return error instanceof Error
      ? error.message
      : "Camera or microphone permission was refused.";
  }
  if (isQuotaError(error)) {
    return FREE_MINUTES_MESSAGE;
  }
  if (videoStopped) {
    return "The class video could not start. Check the connection and try again.";
  }
  return "The class video could not start. Check the connection and try again.";
}
