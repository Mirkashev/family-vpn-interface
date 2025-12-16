import TelegramBot from "node-telegram-bot-api";
import { buildCallbackData } from "../../utils/callback";

/**
 * Main screen keyboard (Screen 1)
 */
export function buildMainKeyboard(
  isRoot: boolean
): TelegramBot.InlineKeyboardMarkup {
  const buttons: TelegramBot.InlineKeyboardButton[][] = [
    [
      {
        text: "➕ Создать новый VPN профиль",
        callback_data: buildCallbackData({ action: "peer_create" }),
      },
    ],
    [
      {
        text: "📂 Управление VPN профилями",
        callback_data: buildCallbackData({ action: "peers_list" }),
      },
    ],
  ];

  if (isRoot) {
    buttons.push([
      {
        text: "👤 Управление пользователями",
        callback_data: buildCallbackData({ action: "users_manage" }),
      },
    ]);
  }

  return {
    inline_keyboard: buttons,
  };
}
