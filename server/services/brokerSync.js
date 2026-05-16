function normalizeBrokerTrades(broker, payload) {
  if (!Array.isArray(payload)) return [];
  return payload.map((t) => ({
    symbol: t.symbol || t.instrument || "UNKNOWN",
    side: String(t.side || t.direction || "buy").toLowerCase().includes("sell") ? "sell" : "buy",
    entry: Number(t.entry || t.open || 0),
    exit: Number(t.exit || t.close || 0),
    lots: Number(t.lots || t.volume || t.lot || 0),
    pnl: Number(t.pnl || t.profit || 0),
    strategy: t.strategy || t.setup || "Synced",
    trade_date: (t.trade_date || t.date || "").slice(0, 10),
    notes: `Synced from ${broker}`,
    broker_source: broker
  }));
}

module.exports = { normalizeBrokerTrades };
