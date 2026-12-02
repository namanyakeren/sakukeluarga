import {
  currentMonthKey,
  dateInputToUtc,
  dateKey,
  formatDateID,
  monthLabelID,
  monthRange,
  parseMonthKey,
  shiftDays,
} from "@saku/shared";

export function resolvePeriod(month?: string, from = "", to = "", allowAll = false) {
  if (month === "custom") {
    const start = dateInputToUtc(from, 0);
    const last = dateInputToUtc(to, 0);
    if (!start || !last || dateKey(start) !== from || dateKey(last) !== to || from > to) {
      return {
        month, from, to, start: null, end: null, label: "Rentang tanggal",
        error: "Pilih tanggal mulai dan akhir yang valid. Tanggal akhir tidak boleh sebelum tanggal mulai.",
      };
    }
    return { month, from, to, start, end: shiftDays(last, 1), label: `${formatDateID(start)} s.d. ${formatDateID(last)}` };
  }
  if (allowAll && month === "all") {
    return { month, from: "", to: "", start: null, end: null, label: "Semua tanggal" };
  }
  const range = monthRange(parseMonthKey(month) ?? currentMonthKey());
  return { month: range.key, from: "", to: "", start: range.start, end: range.end, label: monthLabelID(range.key) };
}

export type Period = ReturnType<typeof resolvePeriod>;

export function periodParams(period: Period) {
  const params = new URLSearchParams({ m: period.month });
  if (period.month === "custom") {
    params.set("from", period.from);
    params.set("to", period.to);
  }
  return params;
}
