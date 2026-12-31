import { formatTime } from "@/lib/lagos-time";

// The dates and times of a drop are Lagos times without a zone: "YYYY-MM-DD" and "YYYY-MM-DDTHH:mm".
// Counting with them as if they were UTC keeps the zone of the user's device out of it.
const asNumber = (value: string) => Date.parse(value.length === 10 ? `${value}T00:00Z` : `${value.slice(0, 16)}Z`);
export const addHours = (moment: string, hours: number) => new Date(asNumber(moment) + hours * 3_600_000).toISOString().slice(0, 16);
export const addDays = (date: string, days: number) => addHours(date, days * 24).slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((asNumber(to) - asNumber(from)) / 86_400_000);

/** "Tue 8 Dec" */
export const shortDay = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(asNumber(date.slice(0, 10))).replace(",", "");

/** "Mon 7 Dec, 5:00 PM" */
export const shortMoment = (moment: string) => `${shortDay(moment)}, ${formatTime(moment.slice(11, 16))}`;

const MEAL_NAMES: Record<string, string> = { BREAKFAST: "Breakfast", LUNCH: "Lunch", DINNER: "Dinner", ALL_DAY: "All Day" };
export const mealName = (category: string) => MEAL_NAMES[category] ?? category;
