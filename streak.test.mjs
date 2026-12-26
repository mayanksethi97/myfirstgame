import { test } from "node:test";
import assert from "node:assert/strict";
import { dayNumber, current, recordDay } from "./progress.ts";
test("daily credit, grace day, reset and best", () => {
  const s = { streak: 0, best: 0, lastDay: -1 };
  const first = dayNumber(new Date(2026, 11, 31, 23, 59));
  recordDay(s, first);
  recordDay(s, first);
  assert.equal(s.streak, 1);
  const next = dayNumber(new Date(2027, 0, 1, 0, 1));
  assert.equal(current(s, next), 1);
  recordDay(s, next);
  assert.equal(current(s, next + 1), 2);
  assert.equal(current(s, next + 2), 0);
  recordDay(s, next + 2);
  assert.equal(s.streak, 1);
  assert.equal(s.best, 2);
});
