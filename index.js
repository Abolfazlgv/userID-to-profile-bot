require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const TelegramBot = require('node-telegram-bot-api');

const app = express();
app.use(bodyParser.json());

const TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;

const bot = new TelegramBot(TOKEN);

// webhook route
const WEBHOOK_PATH = `/bot${TOKEN}`;

// set webhook (Render URL بعداً ست میشه)
bot.setWebHook(`https://userid-to-profile-bot.onrender.com${WEBHOOK_PATH}`);

// receive updates
app.post(WEBHOOK_PATH, (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

// health check
app.get('/', (req, res) => {
  res.send('Bot is running 🚀');
});

// /start
bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    "👋 Welcome!\n\nPlease enter your numeric Telegram User ID:"
  );
});

// handle messages
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!text || text === '/start') return;

  if (!/^\d+$/.test(text)) {
    bot.sendMessage(chatId, "❌ Please enter a valid numeric User ID.");
    return;
  }

  const profileLink = `tg://openmessage?user_id=${text}`;

  bot.sendMessage(chatId, "✅ Your profile is here 👇", {
    reply_markup: {
      inline_keyboard: [
        [{ text: "👤 Open Profile", url: profileLink }]
      ]
    }
  });
});

// start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
