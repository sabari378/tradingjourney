const KEY = "trading-journal-trades-v1";

export function loadTrades() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveTrades(trades) {
  localStorage.setItem(KEY, JSON.stringify(trades));
}

export function addTrade(trade) {
  const trades = loadTrades();
  trades.unshift({ id: crypto.randomUUID(), ...trade });
  saveTrades(trades);
  return trades;
}
