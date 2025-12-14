import TelegramBot from "node-telegram-bot-api";
import QRCode from "qrcode";
import { peersService } from "../services/peersService";
import {
  buildPeersListKeyboard,
  buildPeerDetailKeyboard,
} from "../ui/keyboards";
import { buildCallbackData } from "../utils/callback";

/**
 * Peers list handler (Screen 1.2)
 */
export async function handlePeersList(
  bot: TelegramBot,
  chatId: number,
  userId: number
): Promise<void> {
  try {
    const peers = peersService.getUserPeers(userId);

    if (peers.length === 0) {
      await bot.sendMessage(
        chatId,
        '📂 У вас пока нет созданных пиров.\n\nИспользуйте кнопку "➕ Создать новый пир" для создания.',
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
    await bot.sendMessage(chatId, "📂 Выберите пир:", {
      reply_markup: keyboard,
    });
  } catch (error) {
    console.error("Error in handlePeersList:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при загрузке списка пиров."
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
    const peer = peersService.getPeer(peerId);

    if (!peer) {
      await bot.sendMessage(chatId, "❌ Пир не найден.");
      return;
    }

    // Check if user owns this peer
    if (peer.userId !== userId) {
      await bot.sendMessage(chatId, "❌ У вас нет доступа к этому пиру.");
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
      caption: `📱 Пир: ${peer.name}\n\nОтсканируйте QR-код для быстрого подключения.`,
      reply_markup: keyboard,
    });
  } catch (error) {
    console.error("Error in handlePeerDetail:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при загрузке деталей пира."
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
    const peer = peersService.getPeer(peerId);

    if (!peer) {
      await bot.sendMessage(chatId, "❌ Пир не найден.");
      return;
    }

    // Check if user owns this peer
    if (peer.userId !== userId) {
      await bot.sendMessage(chatId, "❌ У вас нет доступа к этому пиру.");
      return;
    }

    // Send config as document
    const configBuffer = Buffer.from(peer.config, "utf-8");
    await bot.sendDocument(
      chatId,
      configBuffer,
      {
        caption: `📥 Конфигурация пира: ${peer.name}`,
      },
      {
        filename: `${peer.name}.conf`,
      }
    );
  } catch (error) {
    console.error("Error in handlePeerDownload:", error);
    await bot.sendMessage(
      chatId,
      "❌ Произошла ошибка при скачивании конфига."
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
    const peer = peersService.getPeer(peerId);

    if (!peer) {
      await bot.sendMessage(chatId, "❌ Пир не найден.");
      return;
    }

    // Check if user owns this peer
    if (peer.userId !== userId) {
      await bot.sendMessage(chatId, "❌ У вас нет доступа к этому пиру.");
      return;
    }

    const deleted = peersService.deletePeer(peerId);

    if (deleted) {
      await bot.sendMessage(chatId, `✅ Пир "${peer.name}" успешно удалён.`);
    } else {
      await bot.sendMessage(chatId, "❌ Не удалось удалить пир.");
    }
  } catch (error) {
    console.error("Error in handlePeerDelete:", error);
    await bot.sendMessage(chatId, "❌ Произошла ошибка при удалении пира.");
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

    const peer = peersService.createPeer(userId, peerName);

    await bot.sendMessage(
      chatId,
      `✅ Пир "${peer.name}" успешно создан!\n\nИспользуйте кнопку "📂 Управление пирами" для просмотра.`
    );
  } catch (error) {
    console.error("Error in handlePeerCreate:", error);
    await bot.sendMessage(chatId, "❌ Произошла ошибка при создании пира.");
  }
}
