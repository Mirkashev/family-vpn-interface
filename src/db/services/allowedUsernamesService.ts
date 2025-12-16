import { DataSource, Repository } from "typeorm";
import { AllowedUsernameEntity } from "../entities/AllowedUsername";

export class AllowedUsernamesService {
  private repo: Repository<AllowedUsernameEntity>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(AllowedUsernameEntity);
  }

  async addAllowedUsername(username: string): Promise<boolean> {
    try {
      const existing = await this.repo.findOne({ where: { username } });
      if (existing) {
        return true; // Already allowed
      }
      const allowed = this.repo.create({ username });
      await this.repo.save(allowed);
      return true;
    } catch (error) {
      console.error("Error adding allowed username:", error);
      return false;
    }
  }

  async isUsernameAllowed(username: string): Promise<boolean> {
    if (!username) {
      return false;
    }
    return this.repo.exist({ where: { username } });
  }

  async removeAllowedUsername(username: string): Promise<boolean> {
    const result = await this.repo.delete({ username });
    return (result.affected || 0) > 0;
  }
}
