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
    ? "🆕 Yeni demo ziyaretçisi!"
    : "✅ Demo işlemi tamamlandı!";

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

app.listen(process.env.PORT || 3000);
