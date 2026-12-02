"use client";

import { useState } from "react";
import type { Period } from "@/lib/period";

export function PeriodFields({ period, months, allowAll = false }: {
  period: Period;
  months: { key: string; label: string }[];
  allowAll?: boolean;
}) {
  const [filters, setFilters] = useState({ month: period.month, from: period.from, to: period.to });
  return (
    <>
      <label className="text-xs text-slate-600">
        Periode
        <select
          name="m"
          aria-label="Periode"
          className="input"
          value={filters.month}
          onChange={(event) => setFilters({ month: event.target.value, from: "", to: "" })}
        >
          <option value="custom">Rentang tanggal khusus</option>
          {allowAll ? <option value="all">Semua tanggal</option> : null}
          {months.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label className="text-xs text-slate-600">
        Tanggal mulai
        <input
          type="date"
          name="from"
          className="input"
          value={filters.from}
          onChange={(event) => setFilters({ ...filters, month: "custom", from: event.target.value })}
          required={filters.month === "custom"}
        />
      </label>
      <label className="text-xs text-slate-600">
        Tanggal akhir
        <input
          type="date"
          name="to"
          className="input"
          value={filters.to}
          min={filters.from || undefined}
          onChange={(event) => setFilters({ ...filters, month: "custom", to: event.target.value })}
          required={filters.month === "custom"}
        />
      </label>
    </>
  );
}
