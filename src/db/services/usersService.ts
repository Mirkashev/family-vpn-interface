import { DataSource, Repository } from "typeorm";
import { UserEntity } from "../entities/User";

export class UsersService {
  private repo: Repository<UserEntity>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(UserEntity);
  }

  async getUserOrCreate(
    telegramId: number,
    username?: string
  ): Promise<UserEntity> {
    let user = await this.repo.findOne({ where: { telegramId } });

    if (!user) {
      // Create new user - use save() directly with plain object to avoid race conditions
      user = this.repo.create({ telegramId, username });
      try {
        return await this.repo.save(user);
      } catch (error: any) {
        // Handle race condition: if user was created between findOne and save
        if (
          error.code === "23505" &&
          error.constraint?.includes("telegramId")
        ) {
          // User was created by another request, fetch it
          user = await this.repo.findOne({ where: { telegramId } });
          if (!user) {
            throw new Error("Failed to create or fetch user");
          }
          // Update username if provided and different
          if (username && user.username !== username) {
            user.username = username;
            return await this.repo.save(user);
          }
          return user;
        }
        throw error;
      }
    } else {
      // Update existing user
      if (username && user.username !== username) {
        user.username = username;
        return await this.repo.save(user);
      }
      return user;
    }
  }

  async getUser(telegramId: number): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { telegramId } });
  }

  async getAllUsers(): Promise<UserEntity[]> {
    return this.repo.find({ order: { createdAt: "DESC" } });
  }

  async deleteUser(telegramId: number): Promise<boolean> {
    const result = await this.repo.delete({ telegramId });
    return (result.affected || 0) > 0;
  }

  async userExists(telegramId: number): Promise<boolean> {
    return this.repo.exist({ where: { telegramId } });
  }

  async getUserByUsername(username: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { username } });
  }
}
