const express = require("express");
const db = require("../db/db");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM trades WHERE user_id = ? ORDER BY trade_date DESC, id DESC").all(req.user.id);
  res.json(rows);
});

router.post("/", (req, res) => {
  const t = req.body;
  const r = db.prepare(`INSERT INTO trades (user_id, symbol, side, entry, exit, lots, pnl, strategy, trade_date, notes, broker_source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(req.user.id, t.symbol, t.side, t.entry, t.exit, t.lots, t.pnl, t.strategy || "", t.date || t.trade_date || "", t.notes || "", t.broker_source || "manual");
  res.json({ id: r.lastInsertRowid });
});

router.post("/bulk", (req, res) => {
  const trades = req.body.trades || [];
  const stmt = db.prepare(`INSERT INTO trades (user_id, symbol, side, entry, exit, lots, pnl, strategy, trade_date, notes, broker_source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  const tx = db.transaction((items) => {
    for (const t of items) {
      stmt.run(req.user.id, t.symbol, t.side, t.entry, t.exit, t.lots, t.pnl, t.strategy || "", t.date || t.trade_date || "", t.notes || "", t.broker_source || "import");
    }
  });
  tx(trades);
  res.json({ inserted: trades.length });
});

module.exports = router;
