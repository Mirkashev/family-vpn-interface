import TelegramBot from "node-telegram-bot-api";
import { UserEntity } from "../../db/entities/User";
import { PaginationMeta } from "../../types";
import { buildCallbackData } from "../../utils/callback";

const ITEMS_PER_PAGE = 10;

/**
 * Users management keyboard (Screen 1.4) - ROOT only
 */
export function buildUsersManageKeyboard(): TelegramBot.InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        {
          text: "➕ Добавить пользователя",
          callback_data: buildCallbackData({ action: "user_create" }),
        },
      ],
      [
        {
          text: "📋 Список пользователей",
          callback_data: buildCallbackData({
            action: "users_list",
            page: 0,
          }),
        },
      ],
      [
        {
          text: "⬅ Назад",
          callback_data: buildCallbackData({ action: "main" }),
        },
      ],
    ],
  };
}

/**
 * Users list keyboard with pagination (Screen 1.5)
 */
export function buildUsersListKeyboard(
  users: UserEntity[],
  page: number,
  totalUsers: number
): TelegramBot.InlineKeyboardMarkup {
  const buttons: TelegramBot.InlineKeyboardButton[][] = [];

  // User buttons
  const userButtons: TelegramBot.InlineKeyboardButton[] = users.map((user) => ({
    text: user.username ? `@${user.username}` : `ID: ${user.telegramId}`,
    callback_data: buildCallbackData({
      action: "user_detail",
      userId: user.telegramId,
    }),
  }));

  if (userButtons.length > 0) {
    buttons.push(userButtons);
  }

  // Pagination buttons
  const totalPages = Math.ceil(totalUsers / ITEMS_PER_PAGE);
  const paginationButtons: TelegramBot.InlineKeyboardButton[] = [];

  if (page > 0) {
    paginationButtons.push({
      text: "◀ Предыдущая",
      callback_data: buildCallbackData({
        action: "users_list",
        page: page - 1,
      }),
    });
  }

  if (page < totalPages - 1) {
    paginationButtons.push({
      text: "Следующая ▶",
      callback_data: buildCallbackData({
        action: "users_list",
        page: page + 1,
      }),
    });
  }

  if (paginationButtons.length > 0) {
    buttons.push(paginationButtons);
  }

  // Back button
  buttons.push([
    {
      text: "⬅ Назад",
      callback_data: buildCallbackData({ action: "users_manage" }),
    },
  ]);

  return {
    inline_keyboard: buttons,
  };
}

/**
 * User detail keyboard (Screen 1.6)
 */
export function buildUserDetailKeyboard(
  userId: number
): TelegramBot.InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        {
          text: "❌ Удалить пользователя",
          callback_data: buildCallbackData({
            action: "user_delete",
            userId,
          }),
        },
      ],
      [
        {
          text: "⬅ Назад",
          callback_data: buildCallbackData({
            action: "users_list",
            page: 0,
          }),
        },
      ],
    ],
  };
}

/**
 * Get pagination metadata
 */
export function getPaginationMeta(
  totalItems: number,
  currentPage: number
): PaginationMeta {
  return {
    page: currentPage,
    totalPages: Math.ceil(totalItems / ITEMS_PER_PAGE),
    totalItems,
    itemsPerPage: ITEMS_PER_PAGE,
  };
}

/**
 * Get paginated items
 */
export function getPaginatedItems<T>(
  items: T[],
  page: number
): { items: T[]; meta: PaginationMeta } {
  const meta = getPaginationMeta(items.length, page);
  const start = page * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const paginatedItems = items.slice(start, end);

  return {
    items: paginatedItems,
    meta,
  };
}
