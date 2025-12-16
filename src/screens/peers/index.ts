import TelegramBot from "node-telegram-bot-api";
import QRCode from "qrcode";
import { peersService } from "../../db/services";
import { buildPeersListKeyboard, buildPeerDetailKeyboard } from "./keyboard";
import { buildCallbackData } from "../../utils/callback";

/**
 * Peers list handler (Screen 1.2)
 */
export async function handlePeersList(
  bot: TelegramBot,
  chatId: number,
  userId: number
): Promise<void> {
  try {
    const peers = await peersService.getUserPeers(userId);

    if (peers.length === 0) {
      await bot.sendMessage(
        chatId,
        '📂 У вас пока нет созданных VPN профилей.\n\nИспользуйте кнопку "➕ Создать VPN профиль" для создания.',
        {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "⬅ Назад",
                  callback_data: buildCallbackData({ action: "main" }),
                },
              ],
            ],
          },
        }
      );
      return;
    }

    const keyboard = buildPeersListKeyboard(peers);
    await bot.sendMessage(chatId, "📂 Выберите VPN профиль:", {
      reply_markup: keyboard,
    });
  } catch (error) {
    console.error("Error in handlePeersList:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при загрузке списка VPN профилей."
    );
  }
}

/**
 * Peer detail handler (Screen 1.3)
 */
export async function handlePeerDetail(
  bot: TelegramBot,
  chatId: number,
  userId: number,
  peerId: string
): Promise<void> {
  try {
    const peer = await peersService.getPeer(peerId);

    if (!peer) {
      await bot.sendMessage(chatId, "❌ VPN профиль не найден.");
      return;
    }

    // Check if user owns this peer
    if (peer.user?.telegramId !== userId) {
      await bot.sendMessage(
        chatId,
        "❌ У вас нет доступа к этому VPN профилю."
      );
      return;
    }

    // Generate QR code
    const qrCodeBuffer = await QRCode.toBuffer(peer.config, {
      errorCorrectionLevel: "M",
      type: "png",
      width: 300,
    });

    const keyboard = buildPeerDetailKeyboard(peerId);

    // Send QR code as photo
    await bot.sendPhoto(chatId, qrCodeBuffer, {
      caption: `📱 VPN профиль: ${peer.name}\n\nОтсканируйте QR-код для быстрого подключения.`,
      reply_markup: keyboard,
    });
  } catch (error) {
    console.error("Error in handlePeerDetail:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при загрузке деталей VPN профиля."
    );
  }
}

/**
 * Peer download handler
 */
export async function handlePeerDownload(
  bot: TelegramBot,
  chatId: number,
  userId: number,
  peerId: string
): Promise<void> {
  try {
    const peer = await peersService.getPeer(peerId);

    if (!peer) {
      await bot.sendMessage(chatId, "❌ VPN профиль не найден.");
      return;
    }

    // Check if user owns this peer
    if (peer.user?.telegramId !== userId) {
      await bot.sendMessage(
        chatId,
        "❌ У вас нет доступа к этому VPN профилю."
      );
      return;
    }

    // Send config as document
    const configBuffer = Buffer.from(peer.config, "utf-8");
    await bot.sendDocument(
      chatId,
      configBuffer,
      {
        caption: `📥 Конфигурация VPN профиля: ${peer.name}`,
      },
      {
        filename: `${peer.name}.conf`,
      }
    );
  } catch (error) {
    console.error("Error in handlePeerDownload:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при скачивании VPN профиля."
    );
  }
}

/**
 * Peer delete handler
 */
export async function handlePeerDelete(
  bot: TelegramBot,
  chatId: number,
  userId: number,
  peerId: string
): Promise<void> {
  try {
    const peer = await peersService.getPeer(peerId);

    if (!peer) {
      await bot.sendMessage(chatId, "❌ VPN профиль не найден.");
      return;
    }

    // Check if user owns this peer
    if (peer.user?.telegramId !== userId) {
      await bot.sendMessage(
        chatId,
        "❌ У вас нет доступа к этому VPN профилю."
      );
      return;
    }

    const deleted = await peersService.deletePeer(peerId);

    if (deleted) {
      await bot.sendMessage(
        chatId,
        `✅ VPN профиль "${peer.name}" успешно удалён.`
      );
    } else {
      await bot.sendMessage(chatId, "❌ Не удалось удалить VPN профиль.");
    }
  } catch (error) {
    console.error("Error in handlePeerDelete:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при удалении VPN профиля."
    );
  }
}

/**
 * Peer create handler
 */
export async function handlePeerCreate(
  bot: TelegramBot,
  chatId: number,
  userId: number
): Promise<void> {
  try {
    // Generate peer name based on timestamp
    const peerName = `peer_${Date.now()}`;

    const peer = await peersService.createPeer(userId, peerName);

    await bot.sendMessage(
      chatId,
      `✅ VPN профиль "${peer.name}" успешно создан!\n\nИспользуйте кнопку "📂 Управление VPN профилями" для просмотра.`
    );
  } catch (error) {
    console.error("Error in handlePeerCreate:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при создании VPN профиля."
    );
  }
}
