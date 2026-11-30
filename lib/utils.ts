import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Fixed "today" for the demo so gap-year countdowns are stable. */
export const DEMO_TODAY = "2026-11-30";
export const MEASUREMENT_YEAR = 2026;

export function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${m}/${d}/${y}`;
}

export function ageOn(dob: string, onIso: string = DEMO_TODAY) {
  const b = new Date(dob);
  const t = new Date(onIso);
  let age = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
  return age;
}

export function daysLeftInGapYear(onIso: string = DEMO_TODAY) {
  const end = new Date(`${MEASUREMENT_YEAR}-12-31T00:00:00`);
  const t = new Date(`${onIso.slice(0, 10)}T00:00:00`);
  return Math.max(0, Math.round((end.getTime() - t.getTime()) / 86_400_000));
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

/** "Now" on the demo clock: DEMO_TODAY's date with the real time of day, so ages and SLAs stay stable. */
export function demoNowIso() {
  const t = new Date().toISOString().slice(10);
  return `${DEMO_TODAY}${t}`;
}

/** Whole days between an ISO timestamp and demo now. */
export function ageInDays(iso: string) {
  return Math.max(0, Math.floor((new Date(demoNowIso()).getTime() - new Date(iso).getTime()) / 86_400_000));
}
