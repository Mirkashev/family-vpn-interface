import TelegramBot from "node-telegram-bot-api";
import { PeerEntity } from "../../db/entities/Peer";
import { buildCallbackData } from "../../utils/callback";

/**
 * Peers list keyboard (Screen 1.2)
 */
export function buildPeersListKeyboard(
  peers: PeerEntity[]
): TelegramBot.InlineKeyboardMarkup {
  const buttons: TelegramBot.InlineKeyboardButton[] = peers.map((peer) => ({
    text: peer.name,
    callback_data: buildCallbackData({
      action: "peer_detail",
      peerId: peer.id,
    }),
  }));

  // Add back button
  buttons.push({
    text: "⬅ Назад",
    callback_data: buildCallbackData({ action: "main" }),
  });

  return {
    inline_keyboard: [buttons],
  };
}

/**
 * Peer detail keyboard (Screen 1.3)
 */
export function buildPeerDetailKeyboard(
  peerId: string
): TelegramBot.InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        {
          text: "📥 Скачать VPN профиль",
          callback_data: buildCallbackData({
            action: "peer_download",
            peerId,
          }),
        },
      ],
      [
        {
          text: "❌ Удалить VPN профиль",
          callback_data: buildCallbackData({
            action: "peer_delete",
            peerId,
          }),
        },
      ],
      [
        {
          text: "⬅ Назад",
          callback_data: buildCallbackData({ action: "peers_list" }),
        },
      ],
    ],
  };
}
