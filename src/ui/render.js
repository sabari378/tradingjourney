export function calcStats(trades) {
  const total = trades.length;
  const pnl = trades.reduce((s, t) => s + Number(t.pnl || 0), 0);
  const wins = trades.filter((t) => Number(t.pnl) > 0).length;
  const losses = trades.filter((t) => Number(t.pnl) < 0).length;
  const winRate = total ? (wins / total) * 100 : 0;
  return { total, pnl, wins, losses, winRate };
}

export function renderStats(el, stats) {
  el.innerHTML = `<div class="stats-grid">
    <div class="stat"><h3>Total Trades</h3><p>${stats.total}</p></div>
    <div class="stat"><h3>Net PnL</h3><p class="${stats.pnl >= 0 ? "profit" : "loss"}">$${stats.pnl.toFixed(2)}</p></div>
    <div class="stat"><h3>Win Rate</h3><p>${stats.winRate.toFixed(1)}%</p></div>
    <div class="stat"><h3>Wins / Losses</h3><p>${stats.wins} / ${stats.losses}</p></div>
  </div>`;
}

export function renderRows(el, trades) {
  el.innerHTML = trades.map((t) => `<tr>
    <td>${t.date || "-"}</td>
    <td>${t.symbol}</td>
    <td>${t.side}</td>
    <td>${Number(t.entry || 0)}</td>
    <td>${Number(t.exit || 0)}</td>
    <td>${Number(t.lots || 0)}</td>
    <td class="${Number(t.pnl) >= 0 ? "profit" : "loss"}">$${Number(t.pnl).toFixed(2)}</td>
    <td>${t.strategy || "-"}</td>
  </tr>`).join("");
}
