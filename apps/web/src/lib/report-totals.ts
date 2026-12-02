export function summarizeMovements(rows: {
  type: string;
  walletId: string;
  toWalletId: string | null;
  _sum: { amount: bigint | null };
  _count: { _all: number };
}[], wallets: ReadonlySet<string>) {
  let income = 0n;
  let expense = 0n;
  let incoming = 0n;
  let outgoing = 0n;
  let internal = 0n;
  let transferCount = 0;
  let count = 0;
  for (const row of rows) {
    const amount = row._sum.amount ?? 0n;
    count += row._count._all;
    if (row.type === "INCOME") income += amount;
    if (row.type === "EXPENSE") expense += amount;
    if (row.type === "TRANSFER") {
      const from = wallets.has(row.walletId);
      const to = row.toWalletId !== null && wallets.has(row.toWalletId);
      transferCount += row._count._all;
      if (from && to) internal += amount;
      else if (from) outgoing += amount;
      else if (to) incoming += amount;
    }
  }
  const net = income - expense;
  return { income, expense, incoming, outgoing, internal, transferCount, count, net, change: net + incoming - outgoing };
}
