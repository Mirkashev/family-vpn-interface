import 'dotenv/config';
import TelegramBot from 'node-telegram-bot-api';
import { handleMainScreen } from './handlers/mainHandler';
import {
  handlePeersList,
  handlePeerDetail,
  handlePeerDownload,
  handlePeerDelete,
  handlePeerCreate,
} from './handlers/peersHandler';
import {
  handleUsersManage,
  handleUsersList,
  handleUserDetail,
  handleUserDelete,
  handleUserCreate,
} from './handlers/usersHandler';
import { parseCallbackData, isValidCallbackData } from './utils/callback';
import { usersService } from './services/usersService';

/**
 * Main bot initialization and setup
 */

// Validate environment variables
const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) {
  console.error('❌ BOT_TOKEN is not set in environment variables');
  process.exit(1);
}

// Initialize bot
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Error handling for bot
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

bot.on('error', (error) => {
  console.error('Bot error:', error);
});

/**
 * Start command handler
 */
bot.onText(/\/start/, async (msg) => {
  try {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;

    if (!userId) {
      await bot.sendMessage(chatId, '❌ Не удалось определить ваш Telegram ID.');
      return;
    }

    // Register or update user
    const username = msg.from?.username;
    usersService.getUserOrCreate(userId, username);

    // Show main screen
    await handleMainScreen(bot, chatId, userId);
  } catch (error) {
    console.error('Error in /start handler:', error);
    if (msg.chat) {
      try {
        await bot.sendMessage(
          msg.chat.id,
          '❌ Произошла ошибка при запуске бота.'
        );
      } catch (sendError) {
        console.error('Error sending error message:', sendError);
      }
    }
  }
});

/**
 * Callback query handler (for inline keyboard buttons)
 */
bot.on('callback_query', async (query) => {
  try {
    const chatId = query.message?.chat.id;
    const userId = query.from?.id;
    const callbackData = query.data;

    if (!chatId || !userId || !callbackData) {
      await bot.answerCallbackQuery(query.id, {
        text: '❌ Некорректные данные запроса.',
        show_alert: true,
      });
      return;
    }

    // Parse and validate callback data
    const parsed = parseCallbackData(callbackData);
    if (!isValidCallbackData(parsed)) {
      await bot.answerCallbackQuery(query.id, {
        text: '❌ Некорректный запрос.',
        show_alert: true,
      });
      return;
    }

    // Answer callback query to remove loading state
    await bot.answerCallbackQuery(query.id);

    // Route to appropriate handler based on action
    switch (parsed.action) {
      case 'main':
        await handleMainScreen(bot, chatId, userId);
        break;

      case 'peers_list':
        await handlePeersList(bot, chatId, userId);
        break;

      case 'peer_detail':
        if (parsed.peerId) {
          await handlePeerDetail(bot, chatId, userId, parsed.peerId);
        }
        break;

      case 'peer_download':
        if (parsed.peerId) {
          await handlePeerDownload(bot, chatId, userId, parsed.peerId);
        }
        break;

      case 'peer_delete':
        if (parsed.peerId) {
          await handlePeerDelete(bot, chatId, userId, parsed.peerId);
          // Return to main screen after deletion
          await handleMainScreen(bot, chatId, userId);
        }
        break;

      case 'peer_create':
        await handlePeerCreate(bot, chatId, userId);
        // Return to main screen after creation
        await handleMainScreen(bot, chatId, userId);
        break;

      case 'users_manage':
        await handleUsersManage(bot, chatId, userId);
        break;

      case 'users_list':
        await handleUsersList(bot, chatId, userId, parsed.page || 0);
        break;

      case 'user_detail':
        if (parsed.userId) {
          await handleUserDetail(bot, chatId, userId, parsed.userId);
        }
        break;

      case 'user_delete':
        if (parsed.userId) {
          await handleUserDelete(bot, chatId, userId, parsed.userId);
          // Return to users list after deletion
          await handleUsersList(bot, chatId, userId, 0);
        }
        break;

      case 'user_create':
        await handleUserCreate(bot, chatId, userId);
        break;

      default:
        await bot.sendMessage(chatId, '❌ Неизвестное действие.');
    }
  } catch (error) {
    console.error('Error in callback_query handler:', error);
    try {
      await bot.answerCallbackQuery(query.id, {
        text: '❌ Произошла ошибка при обработке запроса.',
        show_alert: true,
      });
    } catch (answerError) {
      console.error('Error answering callback query:', answerError);
    }
  }
});

/**
 * Handle text messages (fallback)
 */
bot.on('message', async (msg) => {
  // Ignore commands (handled by onText)
  if (msg.text?.startsWith('/')) {
    return;
  }

  try {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;

    if (!userId) {
      return;
    }

    // Register or update user
    const username = msg.from?.username;
    usersService.getUserOrCreate(userId, username);

    // Show main screen for any text message
    await handleMainScreen(bot, chatId, userId);
  } catch (error) {
    console.error('Error in message handler:', error);
  }
});

// Start bot
console.log('🤖 Bot is starting...');
console.log('✅ Bot is running and waiting for messages...');

