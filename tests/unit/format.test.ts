import { describe, expect, it } from "vitest";
import {
  dayKey,
  formatDate,
  formatDay,
  formatFileSize,
  formatMoney,
  formatTime,
} from "@/lib/format";

describe("formatMoney", () => {
  it.each([
    [4500000, "NGN", "₦45,000"],
    [4500050, "NGN", "₦45,000.50"],
    [0, "NGN", "₦0"],
    [5, "NGN", "₦0.05"],
    [123456789000, "NGN", "₦1,234,567,890"],
    [3000, "USD", "$30"],
    [3005, "USD", "$30.05"],
    [-4500000, "NGN", "-₦45,000"],
  ] as const)("%i %s is %s", (minor, currency, text) => {
    expect(formatMoney(minor, currency)).toBe(text);
  });

  it("refuses part of a kobo", () => {
    expect(() => formatMoney(45.5, "NGN")).toThrow(RangeError);
    expect(() => formatMoney(Number.NaN, "NGN")).toThrow(RangeError);
  });
});

describe("dates", () => {
  // 23:30 UTC on 4 December is already 5 December in Lagos
  const lateEvening = Date.UTC(2026, 11, 4, 23, 30);

  it("uses Lagos unless told otherwise", () => {
    expect(formatDate(lateEvening)).toBe("5 December 2026");
    expect(formatTime(lateEvening)).toBe("00:30");
    expect(dayKey(lateEvening)).toBe("2026-12-05");
    expect(formatDate(lateEvening, "Europe/London")).toBe("4 December 2026");
  });

  it("names the day without a comma", () => {
    expect(formatDay(Date.UTC(2027, 0, 19, 11, 30))).toBe("Tuesday 19 January");
  });

  it("follows the clock change in London while Lagos stays put", () => {
    const winter = Date.UTC(2027, 0, 19, 11, 30);
    const summer = Date.UTC(2027, 6, 20, 11, 30);
    expect([formatTime(winter), formatTime(winter, "Europe/London")]).toEqual(["12:30", "11:30"]);
    expect([formatTime(summer), formatTime(summer, "Europe/London")]).toEqual(["12:30", "12:30"]);
  });
});

it("formats file sizes", () => {
  expect(formatFileSize(240_000)).toBe("240 KB");
  expect(formatFileSize(999_700)).toBe("1 MB");
  expect(formatFileSize(1_240_000)).toBe("1.2 MB");
});
