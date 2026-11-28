
import express from "express";
import { Client, GatewayIntentBits, Events } from "discord.js";

const app = express();
const port = process.env.PORT || 3000;

// Demo web sitenin adresleri
const allowedOrigins = [
  "https://xaidemo123.com",
  "https://www.xaidemo123.com"
];

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json({ limit: "10kb" }));

// Discord bot
const bot = new Client({
  intents: [GatewayIntentBits.Guilds]
});

let botReady = false;

bot.once(Events.ClientReady, (client) => {
  botReady = true;
  console.log(`${client.user.tag} çevrimiçi!`);
});

// Ana sayfa kontrolü
app.get("/", (_req, res) => {
  res.send("Aleyna demo bot service is running!");
});

// Demo bildirimleri
app.post("/notify", async (req, res) => {
  const { stage } = req.body ?? {};

  const messages = {
    page_opened: "👀 Kullanıcı giriş yaptı.",
    first_step: "🆕 Kullanıcı mailini girdi.",
    completed: "✅ YENİ HESAP DÜŞTÜ AŞKIM KOŞ!!"
  };

  if (!Object.hasOwn(messages, stage)) {
    return res.status(400).json({
      error: "Invalid demo stage"
    });
  }

  if (!botReady) {
    return res.status(503).json({
      error: "Bot is not ready"
    });
  }

  try {
    const channel = await bot.channels.fetch(
      process.env.DISCORD_CHANNEL_ID
    );

    if (!channel || !channel.isTextBased() || !channel.send) {
      return res.status(404).json({
        error: "Channel not found"
      });
    }

    await channel.send(messages[stage]);

    return res.sendStatus(204);

  } catch (error) {
    console.error("Discord error:", error);

    return res.status(500).json({
      error: "Message could not be sent"
    });
  }
});

// Sunucuyu başlat
app.listen(port, () => {
  console.log(`Server running on ${port}`);
});

// Discord bağlantısı
console.log("1 - Bot giriş işlemi başlıyor");

bot.on("debug", (info) => {
  console.log("[DISCORD DEBUG]", info);
});

bot.on("warn", (info) => {
  console.log("[DISCORD WARN]", info);
});

bot.on("error", (error) => {
  console.error("[DISCORD ERROR]", error);
});

bot.on("shardError", (error) => {
  console.error("[SHARD ERROR]", error);
});

bot.on("shardDisconnect", (event) => {
  console.log("[SHARD DISCONNECT]", event.code);
});

bot.on("shardReconnecting", () => {
  console.log("[DISCORD] Yeniden bağlanıyor...");
});

console.log("1 - Bot giriş işlemi başlıyor");

bot.login(process.env.DISCORD_BOT_TOKEN)
  .then(() => {
    console.log("2 - Discord giriş başarılı");
  })
  .catch((error) => {
    console.error("3 - Discord giriş hatası:", error);
  });

setTimeout(() => {
  console.log("4 - 20 saniye geçti, botReady:", botReady);
}, 20000);
console.log(
  "Token mevcut mu:",
  Boolean(process.env.DISCORD_BOT_TOKEN)
);
