import TelegramBot from "node-telegram-bot-api";
import { usersService, peersService } from "../../db/services";
import { isRootUser } from "../../utils/auth";
import { buildMainKeyboard } from "./keyboard";

/**
 * Main screen handler (Screen 1)
 * Displays list of user's peers and navigation buttons
 */
export async function handleMainScreen(
  bot: TelegramBot,
  chatId: number,
  userId: number
): Promise<void> {
  try {
    await usersService.getUserOrCreate(userId);
    const peers = await peersService.getUserPeers(userId);
    const isRoot = isRootUser(userId);

    // Build peer list text
    let messageText = "📋 Ваши VPN профили:\n\n";

    if (peers.length === 0) {
      messageText = "У вас пока нет созданных VPN профилей.\n";
      messageText +=
        'Используйте кнопку "➕ Создать новый VPN профиль" для создания.';
    } else {
      peers.forEach((peer, index) => {
        messageText += `${index + 1}. ${peer.name}\n`;
      });
    }

    const keyboard = buildMainKeyboard(isRoot);

    await bot.sendMessage(chatId, messageText, {
      reply_markup: keyboard,
    });
  } catch (error) {
    console.error("Error in handleMainScreen:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при загрузке главного экрана."
    );
  }
}
