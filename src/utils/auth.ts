/**
 * Check if user is root
 */
export function isRootUser(telegramId: number): boolean {
  const rootUsersEnv = process.env.ROOT_USER_TG_ID;
  if (!rootUsersEnv) {
    return false;
  }

  const rootUserIds = rootUsersEnv
    .split(',')
    .map(id => parseInt(id.trim(), 10))
    .filter(id => !isNaN(id) && id > 0);

  return rootUserIds.includes(telegramId);
}

