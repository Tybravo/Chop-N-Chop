/** Turns "13:30:00" into "1:30 PM". */
export function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

/** Times without a zone from the backend are in Lagos time, whatever the customer's device is set to. */
export const lagosTime = (value: string) => new Date(`${value}+01:00`);

/** The date in Lagos as YYYY-MM-DD, today or some days from now. */
export const lagosToday = (daysAhead = 0) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(Date.now() + daysAhead * 86_400_000));
