import type { Role } from "@/lib/api";

const KEY = "sahanetra.session";

export type Session = {
  role: Role;
  token: string;
  username?: string;
  alias?: string;
  studentName?: string;
  meetingCode?: string;
  joinToken?: string;
  consented?: boolean;
};

export function readSession(): Session | null {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Session;
    return parsed.token ? parsed : null;
  } catch {
    return null;
  }
}

export function writeSession(session: Session) {
  sessionStorage.setItem(KEY, JSON.stringify(session));
}

export function patchSession(patch: Partial<Session>) {
  const current = readSession();
  if (!current) return;
  writeSession({ ...current, ...patch });
}

export function clearSession() {
  sessionStorage.removeItem(KEY);
}
