import { User } from '../types';

/**
 * Users Service
 * In-memory storage for users
 * TODO: Replace with database implementation
 */
class UsersService {
  private users: Map<number, User> = new Map();

  /**
   * Get or create user by Telegram ID
   */
  getUserOrCreate(telegramId: number, username?: string): User {
    let user = this.users.get(telegramId);
    
    if (!user) {
      user = {
        telegramId,
        username,
        createdAt: new Date(),
      };
      this.users.set(telegramId, user);
    } else if (username && user.username !== username) {
      // Update username if changed
      user.username = username;
    }
    
    return user;
  }

  /**
   * Get user by Telegram ID
   */
  getUser(telegramId: number): User | undefined {
    return this.users.get(telegramId);
  }

  /**
   * Get all users
   */
  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  /**
   * Delete user by Telegram ID
   * Returns true if user was deleted, false if not found
   */
  deleteUser(telegramId: number): boolean {
    return this.users.delete(telegramId);
  }

  /**
   * Check if user exists
   */
  userExists(telegramId: number): boolean {
    return this.users.has(telegramId);
  }
}

export const usersService = new UsersService();

