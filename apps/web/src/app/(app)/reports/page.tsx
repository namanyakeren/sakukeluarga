import type { Metadata } from "next";
import {
  dateKey,
  formatIDR,
  monthKey,
  monthLabelID,
  recentMonths,
} from "@saku/shared";
import { PeriodFields } from "@/components/period-fields";
import { CategoryBars, TrendChart } from "@/components/charts";
import { IconDownload } from "@/components/icons";
import { ScopeSelect } from "@/components/scope-select";
import { EmptyState, PageHeader, SectionCard, StatCard } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { periodParams, resolvePeriod } from "@/lib/period";
import { getMonthlyTrend, getReportData, resolveScope } from "@/lib/queries";

export const metadata: Metadata = { title: "Laporan" };

function str(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const member = str(params.member);
  const scope = await resolveScope(user, member);
  const period = resolvePeriod(str(params.m), str(params.from), str(params.to));
  const trendDate = period.end ? new Date(period.end.getTime() - 1) : new Date();
  const [report, trend] = period.error ? [null, []] : await Promise.all([
    getReportData(scope, { period }),
    getMonthlyTrend(scope.userIds, recentMonths(6, trendDate)),
  ]);
  const months = recentMonths(18);
  if (period.month !== "custom" && !months.includes(period.month)) months.unshift(period.month);
  const exportParams = periodParams(period);
  if (member) exportParams.set("member", member);
  const lastDay = dateKey(new Date(Math.min(trendDate.getTime(), Date.now())));
  const elapsedDays = period.start
    ? Math.max(1, (Date.parse(lastDay) - Date.parse(dateKey(period.start))) / 86_400_000 + 1)
    : 1;

  return (
    <div className="space-y-5">
      <PageHeader title="Laporan" description={period.label}>
        {scope.canSwitch ? (
          <ScopeSelect members={scope.members} selected={scope.selected} />
        ) : null}
        {report ? (
          <a href={`/api/export?${exportParams}`} className="btn-ghost">
            <IconDownload className="h-4 w-4" />
            Ekspor CSV
          </a>
        ) : null}
      </PageHeader>

      <form method="get" action="/reports" className="card grid gap-2 p-3 sm:grid-cols-4 sm:items-end">
        {member ? <input type="hidden" name="member" value={member} /> : null}
        <div className="sm:col-span-4">
          <h2 className="text-sm font-semibold text-slate-900">Filter periode laporan</h2>
          <p className="mt-1 text-xs text-slate-500">
            Pilih bulan atau isi tanggal mulai dan akhir, lalu terapkan filter. Ekspor CSV mengikuti periode yang diterapkan.
          </p>
        </div>
        <PeriodFields
          key={`${period.month}:${period.from}:${period.to}`}
          period={period}
          months={months.map((key) => ({ key, label: monthLabelID(key) }))}
        />
        <button type="submit" className="btn-primary">Terapkan filter</button>
      </form>
      {period.error ? <p role="alert" className="text-sm text-rose-700">{period.error}</p> : null}
      {report ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Saldo awal periode" value={formatIDR(report.opening)} />
            <StatCard
              label="Pemasukan"
              value={formatIDR(report.summary.income)}
              tone="income"
            />
            <StatCard
              label="Pengeluaran"
              value={formatIDR(report.summary.expense)}
              tone="expense"
              hint={`Rata-rata ${formatIDR(Number(report.summary.expense) / elapsedDays)}/hari`}
            />
            <StatCard label="Selisih pemasukan dan pengeluaran" value={formatIDR(report.summary.net)} />
            <StatCard
              label="Rasio tabungan"
              value={report.summary.income > 0n ? `${Math.round(Number(report.summary.net) / Number(report.summary.income) * 100)}%` : "—"}
            />
            <StatCard
              label="Saldo akhir periode"
              value={formatIDR(report.closing)}
              tone="primary"
            />
          </div>
          <SectionCard title="Ringkasan transfer" description={`${report.summary.transferCount} transfer · ${report.summary.count} transaksi dalam periode`}>
            <dl className="grid gap-3 text-sm sm:grid-cols-4">
              {([
                ["Masuk dari luar cakupan", report.summary.incoming],
                ["Keluar ke luar cakupan", report.summary.outgoing],
                ["Di dalam cakupan", report.summary.internal],
                ["Total nominal transfer", report.summary.incoming + report.summary.outgoing + report.summary.internal],
              ] as const).map(([label, amount]) => (
                <div key={label}>
                  <dt className="text-slate-600">{label}</dt>
                  <dd className="font-semibold tabular-nums">{formatIDR(amount)}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard
              title="Pengeluaran per kategori"
              description={period.label}
            >
              <CategoryBars
                items={report.expenseCategories.map((item) => ({
                  name: item.name,
                  emoji: item.emoji,
                  total: Number(item.total),
                }))}
                tone="expense"
              />
            </SectionCard>

            <SectionCard
              title="Sumber pemasukan"
              description={period.label}
            >
              <CategoryBars
                items={report.incomeCategories.map((item) => ({
                  name: item.name,
                  emoji: item.emoji,
                  total: Number(item.total),
                }))}
                tone="income"
              />
            </SectionCard>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SectionCard
              title="Tren 6 bulan"
              description={`Bulan kalender hingga ${monthLabelID(monthKey(trendDate))}`}
              className="lg:col-span-2"
            >
              <TrendChart data={trend} />
            </SectionCard>

            <SectionCard title="Pengeluaran terbesar" description="Top 5 kategori">
              {report.expenseCategories.length === 0 ? (
                <EmptyState title="Belum ada pengeluaran" description="Pada periode ini." />
              ) : (
                <ol className="space-y-3">
                  {report.expenseCategories.slice(0, 5).map((item, index) => (
                    <li key={item.name} className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-slate-700">
                          {item.emoji} {item.name}
                        </p>
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-slate-900">
                        {formatIDR(item.total)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </SectionCard>
          </div>
        </>
      ) : null}
    </div>
  );
}
