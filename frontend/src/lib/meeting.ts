export function normalizeMeetingCode(value: string) {
  return value.trim().toLowerCase();
}

export function studentJoinUrl(joinPath: string) {
  return `${window.location.origin}${joinPath}`;
}
