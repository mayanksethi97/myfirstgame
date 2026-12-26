export type History = { lastDay: number; streak: number; best: number };
export function dayNumber(date: Date) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}
export function recordDay(s: History, day: number) {
  if (day <= s.lastDay) return;
  s.streak = day === s.lastDay + 1 ? s.streak + 1 : 1;
  s.lastDay = day;
  s.best = Math.max(s.best, s.streak);
}
export function current(s: History, day: number) {
  return day - s.lastDay > 1 ? 0 : s.streak;
}
