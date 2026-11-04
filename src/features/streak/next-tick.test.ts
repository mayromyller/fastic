import { describe, expect, test } from "bun:test";
import { nextTick } from "./next-tick";

describe("nextTick", () => {
  test("escolhe a menor entre meia-noite e meta", () => {
    const now = new Date(2026, 9, 18, 18, 13).getTime();
    const midnight = new Date(2026, 9, 19).getTime();
    const beforeMidnight = new Date(2026, 9, 18, 22).getTime();
    const afterMidnight = new Date(2026, 9, 19, 6).getTime();

    expect(nextTick(now, null)).toBe(midnight);
    expect(nextTick(now, beforeMidnight)).toBe(beforeMidnight);
    expect(nextTick(now, afterMidnight)).toBe(midnight);
    expect(nextTick(now, now - 1)).toBe(midnight);
  });
});
