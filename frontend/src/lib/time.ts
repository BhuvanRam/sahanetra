import type { Stamp } from "@/lib/api";

export function stampUtc(value: Stamp | string | null | undefined) {
  if (!value) return null;
  return typeof value === "string" ? value : value.utc;
}

export function formatLocalTime(value: Stamp | string | null | undefined) {
  const utc = stampUtc(value);
  if (!utc) return "—";
  const date = new Date(utc);
  if (Number.isNaN(date.getTime())) return utc;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date);
}
