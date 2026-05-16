import { parseBrokerCsv } from "./parsers/brokerParsers.js";
import { calcStats, renderRows, renderStats } from "./ui/render.js";

const API =
  window.__API_BASE__ ||
  (window.location.origin && window.location.origin.startsWith("http")
    ? `${window.location.origin}/api`
    : "http://localhost:4000/api");
let token = localStorage.getItem("token") || "";

const authState = document.getElementById("authState");
const statsEl = document.getElementById("stats");
const rowsEl = document.getElementById("tradeRows");

function setAuthText() { authState.textContent = token ? "Logged in" : "Not logged in"; }
setAuthText();

async function api(path, method = "GET", body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
  return data;
}

async function refresh() {
  if (!token) return;
  try {
    const trades = await api("/trades");
    renderRows(rowsEl, trades.map((t) => ({ ...t, date: t.trade_date })));
    renderStats(statsEl, calcStats(trades));
  } catch (err) {
    alert(err.message);
  }
}

document.getElementById("registerBtn").onclick = async () => {
  try {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const data = await api("/auth/register", "POST", { email, password });
    token = data.token;
    localStorage.setItem("token", token);
    setAuthText();
    refresh();
  } catch (err) {
    alert(err.message);
  }
};

document.getElementById("loginBtn").onclick = async () => {
  try {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const data = await api("/auth/login", "POST", { email, password });
    token = data.token;
    localStorage.setItem("token", token);
    setAuthText();
    refresh();
  } catch (err) {
    alert(err.message);
  }
};

document.getElementById("tradeForm").addEventListener("submit", async (e) => {
  try {
    e.preventDefault();
    const d = new FormData(e.target);
    await api("/trades", "POST", {
      symbol: d.get("symbol"), side: d.get("side"), entry: Number(d.get("entry")), exit: Number(d.get("exit")),
      lots: Number(d.get("lots")), pnl: Number(d.get("pnl")), strategy: d.get("strategy"), date: d.get("date"), notes: d.get("notes")
    });
    e.target.reset();
    refresh();
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById("importBtn").onclick = async () => {
  try {
    const file = document.getElementById("csvFile").files?.[0];
    if (!file) return alert("Choose CSV");
    const imported = parseBrokerCsv(await file.text());
    await api("/trades/bulk", "POST", { trades: imported });
    refresh();
    alert(`Imported ${imported.length} trades`);
  } catch (err) {
    alert(err.message);
  }
};

document.getElementById("connectBrokerBtn").onclick = async () => {
  try {
    await api("/brokers/connect", "POST", {
      broker: document.getElementById("broker").value,
      account_label: document.getElementById("accountLabel").value,
      api_key: document.getElementById("apiKey").value,
      api_secret: document.getElementById("apiSecret").value,
      server_url: document.getElementById("serverUrl").value
    });
    alert("Broker connection saved");
  } catch (err) {
    alert(err.message);
  }
};

refresh();
