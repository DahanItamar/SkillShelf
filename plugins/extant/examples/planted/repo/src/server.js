const express = require("express");
const axios = require("axios");

const app = express();
const timeout = Number(process.env.API_TIMEOUT_MS || 5000);

app.get("/report", async (req, res) => {
  const upstream = await axios.get("http://localhost:9000/data", { timeout });
  res.json(upstream.data);
});

app.listen(Number(process.env.PORT || 8080));
