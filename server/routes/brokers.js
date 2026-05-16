const express = require("express");
const db = require("../db/db");
const auth = require("../middleware/auth");
const { normalizeBrokerTrades } = require("../services/brokerSync");

const router = express.Router();
router.use(auth);

router.post("/connect", (req, res) => {
  const { broker, account_label, api_key, api_secret, server_url } = req.body;
  if (!broker) return res.status(400).json({ error: "broker required" });

  db.prepare("INSERT INTO broker_connections (user_id, broker, account_label, api_key, api_secret, server_url) VALUES (?, ?, ?, ?, ?, ?)")
    .run(req.user.id, broker, account_label || "", api_key || "", api_secret || "", server_url || "");
  res.json({ success: true });
});

router.get("/connections", (req, res) => {
  const rows = db.prepare("SELECT id, broker, account_label, server_url, created_at FROM broker_connections WHERE user_id = ? ORDER BY id DESC").all(req.user.id);
  res.json(rows);
});

router.post("/sync/mock", (req, res) => {
  const { broker, trades } = req.body;
  const normalized = normalizeBrokerTrades(broker || "unknown", trades || []);
  res.json({ trades: normalized, count: normalized.length });
});

module.exports = router;
