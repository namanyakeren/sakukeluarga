import assert from "node:assert/strict";
import { it } from "node:test";
import { resolvePeriod } from "../../../apps/web/src/lib/period";
import { summarizeMovements } from "../../../apps/web/src/lib/report-totals";

it("rentang satu hari mencakup tanggal akhir dan menolak tanggal yang tidak valid", () => {
  const period = resolvePeriod("custom", "2026-02-28", "2026-02-28");
  assert.equal(period.start?.toISOString(), "2026-02-27T17:00:00.000Z");
  assert.equal(period.end?.toISOString(), "2026-02-28T17:00:00.000Z");
  assert.ok(resolvePeriod("custom", "2026-02-01", "2026-02-30").error);
  assert.ok(resolvePeriod("custom", "2026-02-02", "2026-02-01").error);
});

it("transfer internal dihitung sekali dan tidak mengubah saldo gabungan", () => {
  const rows = [
    { type: "INCOME", walletId: "a", toWalletId: null, amount: 100n },
    { type: "EXPENSE", walletId: "b", toWalletId: null, amount: 25n },
    { type: "TRANSFER", walletId: "a", toWalletId: "b", amount: 200n },
    { type: "TRANSFER", walletId: "outside", toWalletId: "a", amount: 30n },
    { type: "TRANSFER", walletId: "b", toWalletId: "outside", amount: 10n },
  ].map(({ amount, ...row }) => ({ ...row, _sum: { amount }, _count: { _all: 1 } }));
  assert.deepEqual(summarizeMovements(rows, new Set(["a", "b"])), {
    income: 100n, expense: 25n, incoming: 30n, outgoing: 10n, internal: 200n,
    transferCount: 3, count: 5, net: 75n, change: 95n,
  });
});
