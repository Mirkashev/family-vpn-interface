import TelegramBot from 'node-telegram-bot-api';
import { usersService } from '../services/usersService';
import { peersService } from '../services/peersService';
import { isRootUser } from '../utils/auth';
import {
  buildUsersManageKeyboard,
  buildUsersListKeyboard,
  buildUserDetailKeyboard,
  getPaginatedItems,
} from '../ui/keyboards';
import { buildCallbackData } from '../utils/callback';

/**
 * Users management handler (Screen 1.4) - ROOT only
 */
export async function handleUsersManage(
  bot: TelegramBot,
  chatId: number,
  userId: number
): Promise<void> {
  try {
    if (!isRootUser(userId)) {
      await bot.sendMessage(
        chatId,
        '❌ У вас нет доступа к управлению пользователями.'
      );
      return;
    }

    const keyboard = buildUsersManageKeyboard();
    await bot.sendMessage(
      chatId,
      '👤 Управление пользователями',
      {
        reply_markup: keyboard,
      }
    );
  } catch (error) {
    console.error('Error in handleUsersManage:', error);
    await bot.sendMessage(
      chatId,
      '❌ Произошла ошибка при загрузке экрана управления пользователями.'
    );
  }
}

/**
 * Users list handler with pagination (Screen 1.5)
 */
export async function handleUsersList(
  bot: TelegramBot,
  chatId: number,
  userId: number,
  page: number = 0
): Promise<void> {
  try {
    if (!isRootUser(userId)) {
      await bot.sendMessage(
        chatId,
        '❌ У вас нет доступа к списку пользователей.'
      );
      return;
    }

    const allUsers = usersService.getAllUsers();
    const { items: paginatedUsers, meta } = getPaginatedItems(allUsers, page);

    if (paginatedUsers.length === 0) {
      await bot.sendMessage(
        chatId,
        '📋 Пользователей пока нет.',
        {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: '⬅ Назад',
                  callback_data: buildCallbackData({ action: 'users_manage' }),
                },
              ],
            ],
          },
        }
      );
      return;
    }

    const keyboard = buildUsersListKeyboard(
      paginatedUsers,
      page,
      allUsers.length
    );

    const messageText = `📋 Список пользователей (страница ${page + 1} из ${meta.totalPages}):`;

    await bot.sendMessage(chatId, messageText, {
      reply_markup: keyboard,
    });
  } catch (error) {
    console.error('Error in handleUsersList:', error);
    await bot.sendMessage(
      chatId,
      '❌ Произошла ошибка при загрузке списка пользователей.'
    );
  }
}

/**
 * User detail handler (Screen 1.6)
 */
export async function handleUserDetail(
  bot: TelegramBot,
  chatId: number,
  userId: number,
  targetUserId: number
): Promise<void> {
  try {
    if (!isRootUser(userId)) {
      await bot.sendMessage(
        chatId,
        '❌ У вас нет доступа к деталям пользователя.'
      );
      return;
    }

    const targetUser = usersService.getUser(targetUserId);

    if (!targetUser) {
      await bot.sendMessage(chatId, '❌ Пользователь не найден.');
      return;
    }

    const userPeers = peersService.getUserPeers(targetUserId);
    const peersCount = userPeers.length;

    let messageText = '👤 Информация о пользователе:\n\n';
    messageText += `🆔 Telegram ID: ${targetUser.telegramId}\n`;
    messageText += `👤 Username: ${targetUser.username || 'не указан'}\n`;
    messageText += `📊 Количество пиров: ${peersCount}\n`;
    messageText += `📅 Создан: ${targetUser.createdAt.toLocaleString('ru-RU')}`;

    const keyboard = buildUserDetailKeyboard(targetUserId);

    await bot.sendMessage(chatId, messageText, {
      reply_markup: keyboard,
    });
  } catch (error) {
    console.error('Error in handleUserDetail:', error);
    await bot.sendMessage(
      chatId,
      '❌ Произошла ошибка при загрузке деталей пользователя.'
    );
  }
}

/**
 * User delete handler
 */
export async function handleUserDelete(
  bot: TelegramBot,
  chatId: number,
  userId: number,
  targetUserId: number
): Promise<void> {
  try {
    if (!isRootUser(userId)) {
      await bot.sendMessage(
        chatId,
        '❌ У вас нет доступа к удалению пользователей.'
      );
      return;
    }

    const targetUser = usersService.getUser(targetUserId);

    if (!targetUser) {
      await bot.sendMessage(chatId, '❌ Пользователь не найден.');
      return;
    }

    // TODO: Delete user's peers logic
    // For now, we'll delete peers as well
    peersService.deleteUserPeers(targetUserId);
    const deleted = usersService.deleteUser(targetUserId);

    if (deleted) {
      await bot.sendMessage(
        chatId,
        `✅ Пользователь ${targetUser.username || `ID: ${targetUserId}`} успешно удалён.`
      );
    } else {
      await bot.sendMessage(chatId, '❌ Не удалось удалить пользователя.');
    }
  } catch (error) {
    console.error('Error in handleUserDelete:', error);
    await bot.sendMessage(
      chatId,
      '❌ Произошла ошибка при удалении пользователя.'
    );
  }
}

/**
 * User create handler
 */
export async function handleUserCreate(
  bot: TelegramBot,
  chatId: number,
  userId: number
): Promise<void> {
  try {
    if (!isRootUser(userId)) {
      await bot.sendMessage(
        chatId,
        '❌ У вас нет доступа к созданию пользователей.'
      );
      return;
    }

    await bot.sendMessage(
      chatId,
      '➕ Для добавления пользователя, попросите его написать боту команду /start.\n\nПользователь будет автоматически добавлен в систему.'
    );
  } catch (error) {
    console.error('Error in handleUserCreate:', error);
    await bot.sendMessage(
      chatId,
      '❌ Произошла ошибка при создании пользователя.'
    );
  }
}

