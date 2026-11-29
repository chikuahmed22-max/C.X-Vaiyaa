
require('dotenv').config();

const TelegramBot = require('node-telegram-bot-api');8968312250:AAFMaxILgd-9zc9wy_bamYIuKfErNcEh7jw

const token = process.env.BOT_TOKEN;8968312250:AAFMaxILgd-9zc9wy_bamYIuKfErNcEh7jw

if (!token) {
  console.error('BOT_TOKEN is missing!');
  process.exit(1);8968312250:AAFMaxILgd-9zc9wy_bamYIuKfErNcEh7jw
}

const bot = new TelegramBot(token, {
  polling: true
});

bot.onText(/^\/start$/, (msg) => {
  const name = msg.from.first_name || 'Friend';

  bot.sendMessage(
    msg.chat.id,
    `👋 Welcome ${name}!\n\n🔥 C.X VAIYAAA MD BOT\n\nChoose an option below:`,
    {
      reply_markup: {
        inline_keyboard: [
          [
            { text: '📖 Help', callback_data: 'help' },
            { text: '📊 Status', callback_data: 'status' }
          ],
          [
            { text: '👥 Join Group', url: 'https://t.me/+W9yhk4ptUPpjZTVl }
          ]
        ]
      }
    }
  );
});

bot.on('callback_query', async (query) => {
  if (query.data === 'help') {
    await bot.sendMessage(
      query.message.chat.id,
      'Available commands:\n/start\n/help\n/status\n/ping'
    );
  }

  if (query.data === 'status') {
    await bot.sendMessage(
      query.message.chat.id,
      '🟢 C.X VAIYAAA MD BOT is running!'
    );
  }

  await bot.answerCallbackQuery(query.id);
});

bot.onText(/^\/help$/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    '📖 C.X VAIYAAA MD BOT HELP\n\n/start\n/help\n/status\n/ping'
  );
});

bot.onText(/^\/status$/, (msg) => {
  bot.sendMessage(msg.chat.id, '🟢 Bot is Online!');
});

bot.onText(/^\/ping$/, (msg) => {
  bot.sendMessage(msg.chat.id, '🏓 Pong!');
});

bot.on('polling_error', (error) => {
  console.error('Polling error:', error.message);
});

console.log('🔥 C.X VAIYAAA MD BOT started!');
