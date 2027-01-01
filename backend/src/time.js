function partsInZone(date, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  });
  const bag = Object.fromEntries(
    formatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return bag;
}

function offsetFromName(timeZoneName) {
  if (!timeZoneName || timeZoneName === "GMT" || timeZoneName === "UTC") {
    return "+00:00";
  }
  const match = timeZoneName.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/);
  if (!match) {
    return "+00:00";
  }
  const hours = match[2].padStart(2, "0");
  const minutes = (match[3] || "00").padStart(2, "0");
  return `${match[1]}${hours}:${minutes}`;
}

export function stamp(date = new Date()) {
  const isoUtc = date.toISOString();
  const ist = partsInZone(date, "Asia/Kolkata");
  const london = partsInZone(date, "Europe/London");
  return {
    utc: isoUtc,
    ist: `${ist.year}-${ist.month}-${ist.day}T${ist.hour}:${ist.minute}:${ist.second}${offsetFromName(ist.timeZoneName)}`,
    london: `${london.year}-${london.month}-${london.day}T${london.hour}:${london.minute}:${london.second}${offsetFromName(london.timeZoneName)}`,
  };
}

export function calendarDateIst(date = new Date()) {
  const ist = partsInZone(date, "Asia/Kolkata");
  return `${ist.year}-${ist.month}-${ist.day}`;
}
