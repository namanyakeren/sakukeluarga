import { txTypeLabel } from "@saku/shared";
import { getSessionUser } from "@/lib/auth";
import { resolvePeriod } from "@/lib/period";
import { getReportData, resolveScope } from "@/lib/queries";

function str(value: string | null): string | undefined {
  return value ?? undefined;
}

function csvCell(value: string | number | bigint): string {
  const text = typeof value === "string" && /^(?:\s*[=+@-]|[\t\r\n])/.test(value)
    ? `'${value}` : String(value);
  if (/[",\r\n;]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const url = new URL(request.url);
  const scope = await resolveScope(user, str(url.searchParams.get("member")));

  const period = resolvePeriod(
    str(url.searchParams.get("m")), str(url.searchParams.get("from")), str(url.searchParams.get("to")), true,
  );
  if (period.error) return new Response(period.error, { status: 400 });
  const filters = {
    period,
    type: str(url.searchParams.get("type")),
    walletId: str(url.searchParams.get("walletId")),
    categoryId: str(url.searchParams.get("categoryId")),
    q: str(url.searchParams.get("q")),
  };

  const { rows, summary, opening, closing, incomeCategories, expenseCategories, isFiltered } =
    await getReportData(scope, filters, true);
  const balanceLabel = isFiltered ? " (semua mutasi dompet dalam periode)" : "";
  const sectionRows: (string | number | bigint)[][] = [
    ["Ringkasan transaksi", period.label],
    ["Saldo awal periode", opening],
    ["Total pemasukan", summary.income],
    ["Total pengeluaran", summary.expense],
    ["Selisih pemasukan dan pengeluaran", summary.net],
    ["Saldo akhir periode" + balanceLabel, closing],
    ["Jumlah transaksi", summary.count],
    [],
    ["Sumber pemasukan", "Nominal"],
    ...incomeCategories.map(({ name, total }) => [name, total]),
    [],
    ["Pengeluaran per kategori", "Nominal"],
    ...expenseCategories.map(({ name, total }) => [name, total]),
    [],
    ["Ringkasan transfer", "Nominal"],
    ["Transfer masuk dari luar cakupan", summary.incoming],
    ["Transfer keluar ke luar cakupan", summary.outgoing],
    ["Transfer di dalam cakupan", summary.internal],
    ["Total nominal transfer", summary.incoming + summary.outgoing + summary.internal],
    ["Jumlah transfer", summary.transferCount],
    [],
    ["Detail transaksi"],
  ];

  const header = [
    "Tanggal",
    "Jenis",
    "Dompet",
    "Dompet Tujuan",
    "Kategori",
    "Catatan",
    "Nominal",
    "Sumber",
    "Anggota",
    "Arah transfer",
  ];

  sectionRows.push(header);
  for (const row of rows) {
    sectionRows.push([
      row.dateInput,
      txTypeLabel(row.type),
      row.walletName,
      row.toWalletName ?? "",
      row.categoryName ?? "",
      row.note,
      row.amount,
      row.source,
      row.userName,
      row.type !== "TRANSFER" ? "" : row.transferInternal ? "Internal" : row.transferIn ? "Masuk" : "Keluar",
    ]);
  }

  const csv = `\uFEFF${sectionRows.map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
  const filenamePeriod = period.month === "custom" ? `${period.from}_${period.to}` : period.month;

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="saku-${filenamePeriod}.csv"`,
      "cache-control": "no-store",
    },
  });
}
