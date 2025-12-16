import "dotenv/config";
import TelegramBot from "node-telegram-bot-api";
import { AppDataSource } from "./db/data-source";
import {
  initDbServices,
  usersService,
  allowedUsernamesService,
} from "./db/services";
import { handleMainScreen } from "./screens/main";
import {
  handlePeersList,
  handlePeerDetail,
  handlePeerDownload,
  handlePeerDelete,
  handlePeerCreate,
} from "./screens/peers";
import {
  handleUsersManage,
  handleUsersList,
  handleUserDetail,
  handleUserDelete,
  handleUserCreate,
} from "./screens/users";
import { parseCallbackData, isValidCallbackData } from "./utils/callback";
import {
  isWaitingForUsername,
  setWaitingForUsername,
} from "./utils/userInputState";
import { isRootUser } from "./utils/auth";

/**
 * Main bot initialization and setup
 */

// Validate environment variables
const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) {
  console.error("❌ BOT_TOKEN is not set in environment variables");
  process.exit(1);
}

// Initialize bot with improved error handling
const bot = new TelegramBot(BOT_TOKEN, {
  polling: {
    interval: 1000, // Polling interval in ms
    autoStart: true,
    params: {
      timeout: 10, // Request timeout in seconds
    },
  },
});

// Error handling for bot
bot.on("polling_error", (error) => {
  // Filter out network errors that are expected in Docker environments
  const errorMessage = error.message || String(error);
  const isNetworkError =
    errorMessage.includes("socket hang up") ||
    errorMessage.includes("ECONNRESET") ||
    errorMessage.includes("ETIMEDOUT") ||
    errorMessage.includes("ENOTFOUND") ||
    errorMessage.includes("TLS connection");

  if (isNetworkError) {
    // Log as warning, not error - these are often transient
    console.warn(
      "⚠️  Network error during polling (will retry):",
      errorMessage
    );
  } else {
    // Log other errors as critical
    console.error("❌ Critical polling error:", error);
  }
});

bot.on("error", (error) => {
  console.error("❌ Bot error:", error);
});

function registerBotHandlers(): void {
  /**
   * Start command handler
   */
  bot.onText(/\/start/, async (msg) => {
    try {
      const chatId = msg.chat.id;
      const userId = msg.from?.id;

      if (!userId) {
        await bot.sendMessage(
          chatId,
          "❌ Не удалось определить ваш Telegram ID."
        );
        return;
      }

      // Register or update user
      const username = msg.from?.username;
      await usersService.getUserOrCreate(userId, username);

      // Check if user is allowed (root users are always allowed)
      if (!isRootUser(userId)) {
        if (!username) {
          await bot.sendMessage(
            chatId,
            "❌ Вам отказано в доступе. Обратитесь к администратору."
          );
          return;
        }
        const isAllowed = await allowedUsernamesService.isUsernameAllowed(
          username
        );
        if (!isAllowed) {
          await bot.sendMessage(
            chatId,
            "❌ Вам отказано в доступе. Обратитесь к администратору."
          );
          return;
        }
      }

      // Show main screen
      await handleMainScreen(bot, chatId, userId);
    } catch (error) {
      console.error("Error in /start handler:", error);
      if (msg.chat) {
        try {
          await bot.sendMessage(
            msg.chat.id,
            "❌ Произошла ошибка при запуске бота."
          );
        } catch (sendError) {
          console.error("Error sending error message:", sendError);
        }
      }
    }
  });

  /**
   * Callback query handler (for inline keyboard buttons)
   */
  bot.on("callback_query", async (query) => {
    try {
      const chatId = query.message?.chat.id;
      const userId = query.from?.id;
      const callbackData = query.data;

      if (!chatId || !userId || !callbackData) {
        await bot.answerCallbackQuery(query.id, {
          text: "❌ Некорректные данные запроса.",
          show_alert: true,
        });
        return;
      }

      // Parse and validate callback data
      const parsed = parseCallbackData(callbackData);
      if (!isValidCallbackData(parsed)) {
        await bot.answerCallbackQuery(query.id, {
          text: "❌ Некорректный запрос.",
          show_alert: true,
        });
        return;
      }

      // Answer callback query to remove loading state
      await bot.answerCallbackQuery(query.id);

      // Route to appropriate handler based on action
      switch (parsed.action) {
        case "main":
          await handleMainScreen(bot, chatId, userId);
          break;

        case "peers_list":
          await handlePeersList(bot, chatId, userId);
          break;

        case "peer_detail":
          if (parsed.peerId) {
            await handlePeerDetail(bot, chatId, userId, parsed.peerId);
          }
          break;

        case "peer_download":
          if (parsed.peerId) {
            await handlePeerDownload(bot, chatId, userId, parsed.peerId);
          }
          break;

        case "peer_delete":
          if (parsed.peerId) {
            await handlePeerDelete(bot, chatId, userId, parsed.peerId);
            // Return to main screen after deletion
            await handleMainScreen(bot, chatId, userId);
          }
          break;

        case "peer_create":
          await handlePeerCreate(bot, chatId, userId);
          // Return to main screen after creation
          await handleMainScreen(bot, chatId, userId);
          break;

        case "users_manage":
          await handleUsersManage(bot, chatId, userId);
          break;

        case "users_list":
          await handleUsersList(bot, chatId, userId, parsed.page || 0);
          break;

        case "user_detail":
          if (parsed.userId) {
            await handleUserDetail(bot, chatId, userId, parsed.userId);
          }
          break;

        case "user_delete":
          if (parsed.userId) {
            await handleUserDelete(bot, chatId, userId, parsed.userId);
            // Return to users list after deletion
            await handleUsersList(bot, chatId, userId, 0);
          }
          break;

        case "user_create":
          await handleUserCreate(bot, chatId, userId);
          break;

        default:
          await bot.sendMessage(chatId, "❌ Неизвестное действие.");
      }
    } catch (error) {
      console.error("Error in callback_query handler:", error);
      try {
        await bot.answerCallbackQuery(query.id, {
          text: "❌ Произошла ошибка при обработке запроса.",
          show_alert: true,
        });
      } catch (answerError) {
        console.error("Error answering callback query:", answerError);
      }
    }
  });

  /**
   * Handle text messages (fallback)
   */
  bot.on("message", async (msg) => {
    // Ignore commands (handled by onText)
    if (msg.text?.startsWith("/")) {
      return;
    }

    try {
      const chatId = msg.chat.id;
      const userId = msg.from?.id;

      if (!userId) {
        return;
      }

      // Handle username input for user creation (root only)
      if (isRootUser(userId) && isWaitingForUsername(userId) && msg.text) {
        const usernameToAllow = msg.text.trim().replace("@", "");
        setWaitingForUsername(userId, false);

        if (!usernameToAllow) {
          await bot.sendMessage(
            chatId,
            "❌ Никнейм не может быть пустым. Операция отменена."
          );
          return;
        }

        const added = await allowedUsernamesService.addAllowedUsername(
          usernameToAllow
        );
        if (added) {
          await bot.sendMessage(
            chatId,
            `✅ Пользователь @${usernameToAllow} получил доступ к боту.\n\nТеперь он может написать /start и начать использовать бота.`
          );
        } else {
          await bot.sendMessage(
            chatId,
            `❌ Произошла ошибка при добавлении пользователя @${usernameToAllow}.`
          );
        }
        return;
      }

      // Register or update user
      const username = msg.from?.username;
      await usersService.getUserOrCreate(userId, username);

      // Check if user is allowed (root users are always allowed)
      if (!isRootUser(userId)) {
        if (!username) {
          await bot.sendMessage(
            chatId,
            "❌ Вам отказано в доступе. Обратитесь к администратору."
          );
          return;
        }
        const isAllowed = await allowedUsernamesService.isUsernameAllowed(
          username
        );
        if (!isAllowed) {
          await bot.sendMessage(
            chatId,
            "❌ Вам отказано в доступе. Обратитесь к администратору."
          );
          return;
        }
      }

      // Show main screen for any text message
      await handleMainScreen(bot, chatId, userId);
    } catch (error) {
      console.error("Error in message handler:", error);
    }
  });
}

async function bootstrap(): Promise<void> {
  try {
    await AppDataSource.initialize();
    initDbServices(AppDataSource);
    registerBotHandlers();
    console.log(
      "✅ Database connected. Bot is running and waiting for messages..."
    );
  } catch (error) {
    console.error("❌ Failed to initialize application:", error);
    process.exit(1);
  }
}

// Start bot
console.log("🤖 Bot is starting...");
bootstrap();
