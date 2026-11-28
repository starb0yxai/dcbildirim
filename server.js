
import express from "express";
import { Client, GatewayIntentBits, Events } from "discord.js";

const app = express();
app.use(express.json());

const allowedOrigins = [
  "https://snapchathelpcenter.gt.tc/",
  "https://www.snapchathelpcenter.gt.tc/"
];

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const bot = new Client({
  intents: [GatewayIntentBits.Guilds]
});

let botReady = false;

bot.once(Events.ClientReady, (client) => {
  botReady = true;
  console.log(`${client.user.tag} çevrimiçi!`);
});

app.get("/", (_req, res) => {
  res.send("Aleyna bot service is running!");
});

app.post("/notify", async (req, res) => {
  const { stage } = req.body ?? {};

  const messages = {
    page_opened: "👀 Bir kullanıcı giriş yaptı",
    first_step: "🆕 Mail girildi",
    completed: "✅ YENİ HESAP DÜŞTÜ!!!!!!!"
  };

  if (!Object.hasOwn(messages, stage)) {
    return res.status(400).json({ error: "Invalid stage" });
  }

  if (!botReady) {
    return res.status(503).json({ error: "Bot is not ready" });
  }

  try {
    const channel = await bot.channels.fetch(
      process.env.DISCORD_CHANNEL_ID
    );

    if (!channel || !channel.isTextBased()) {
      return res.status(404).json({ error: "Channel not found" });
    }

    await channel.send(messages[stage]);
    res.sendStatus(204);
  } catch (error) {
    console.error("Discord error:", error);
    res.status(500).json({ error: "Message could not be sent" });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server running on ${port}`);
});

bot.login(process.env.DISCORD_BOT_TOKEN)
  .then(() => console.log("Discord giriş isteği gönderildi"))
  .catch(error => console.error("Discord giriş hatası:", error));
