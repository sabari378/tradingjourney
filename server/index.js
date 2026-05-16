require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

if (!process.env.JWT_SECRET) {
  throw new Error("Missing JWT_SECRET. Set it in .env before starting the server.");
}

require("./db/db");

const authRoutes = require("./routes/auth");
const tradeRoutes = require("./routes/trades");
const brokerRoutes = require("./routes/brokers");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "..")));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/trades", tradeRoutes);
app.use("/api/brokers", brokerRoutes);
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "index.html"));
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
