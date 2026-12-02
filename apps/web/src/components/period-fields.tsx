"use client";

import { useState } from "react";
import type { Period } from "@/lib/period";

export function PeriodFields({ period, months, allowAll = false }: {
  period: Period;
  months: { key: string; label: string }[];
  allowAll?: boolean;
}) {
  const [month, setMonth] = useState(period.month);
  return (
    <>
      <select name="m" aria-label="Periode" className="input" value={month} onChange={(event) => setMonth(event.target.value)}>
        {allowAll ? <option value="all">Semua tanggal</option> : null}
        {months.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
        <option value="custom">Rentang tanggal</option>
      </select>
      <label className="text-xs text-slate-600" hidden={month !== "custom"}>
        Tanggal mulai
        <input type="date" name="from" className="input" defaultValue={period.from} disabled={month !== "custom"} required />
      </label>
      <label className="text-xs text-slate-600" hidden={month !== "custom"}>
        Tanggal akhir
        <input type="date" name="to" className="input" defaultValue={period.to} disabled={month !== "custom"} required />
      </label>
    </>
  );
}
