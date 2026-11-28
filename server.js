import express from "express";

const app = express();
app.use(express.json());

app.post("/notify", async (req, res) => {
  const { stage } = req.body;

  const allowed = ["first_step", "completed"];

  if (!allowed.includes(stage)) {
    return res.status(400).json({ error: "Invalid stage" });
  }

  const message = stage === "first_step"
    ? "🆕 Yeni Hesap Geldi"
    : "✅ HESAP DÜŞTÜ!!!!!!";

  const response = await fetch(
    process.env.DISCORD_WEBHOOK_URL,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: message })
    }
  );

  res.sendStatus(response.ok ? 200 : 500);
});

app.get("/", (req, res) => {
  res.send("Demo notification service is running!");
});
app.use((req, res, next) => {
  const allowedOrigins = [
    "https://snapchathelpcenter.gt.tc/",
    "https://www.snapchathelpcenter.gt.tc/"
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.listen(process.env.PORT || 3000);
