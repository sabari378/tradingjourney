function csvToRows(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (!lines.length) return [];
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const cols = line.split(",");
    const row = {};
    headers.forEach((h, i) => { row[h] = (cols[i] || "").trim(); });
    return row;
  });
}

function normalize(row, map) {
  const pnl = Number(row[map.pnl] || 0);
  return {
    symbol: row[map.symbol] || "UNKNOWN",
    side: (row[map.side] || "buy").toLowerCase().includes("sell") ? "sell" : "buy",
    entry: Number(row[map.entry] || 0),
    exit: Number(row[map.exit] || 0),
    lots: Number(row[map.lots] || 0),
    pnl,
    strategy: row[map.strategy] || "Imported",
    date: (row[map.date] || "").slice(0, 10),
    notes: "Imported from broker statement"
  };
}

export function parseBrokerCsv(text) {
  const rows = csvToRows(text);
  if (!rows.length) return [];
  const headers = Object.keys(rows[0]);

  const mt = ["symbol", "type", "open price", "close price", "profit", "close time"];
  const match = ["instrument", "side", "open", "close", "profit", "close time"];
  const fp = ["symbol", "direction", "entry", "exit", "pnl", "date"];

  const has = (set) => set.every((x) => headers.includes(x));

  if (has(mt)) {
    return rows.map((r) => normalize(r, {
      symbol: "symbol", side: "type", entry: "open price", exit: "close price", lots: "size", pnl: "profit", strategy: "comment", date: "close time"
    }));
  }
  if (has(match)) {
    return rows.map((r) => normalize(r, {
      symbol: "instrument", side: "side", entry: "open", exit: "close", lots: "volume", pnl: "profit", strategy: "label", date: "close time"
    }));
  }
  if (has(fp)) {
    return rows.map((r) => normalize(r, {
      symbol: "symbol", side: "direction", entry: "entry", exit: "exit", lots: "lot", pnl: "pnl", strategy: "setup", date: "date"
    }));
  }

  throw new Error("Unsupported CSV format. Export from MetaTrader, Match-Trader, or Funding Pips statement.");
}
