import { DataSource, Repository } from "typeorm";
import { PeerEntity } from "../entities/Peer";
import { UserEntity } from "../entities/User";

export class PeersService {
  private repo: Repository<PeerEntity>;
  private usersRepo: Repository<UserEntity>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(PeerEntity);
    this.usersRepo = dataSource.getRepository(UserEntity);
  }

  private generateConfigStub(name: string, userId: number): string {
    return `[Interface]
PrivateKey = STUB_PRIVATE_KEY_${name}
Address = 10.0.0.${userId % 255}/32
DNS = 8.8.8.8

[Peer]
PublicKey = STUB_SERVER_PUBLIC_KEY
Endpoint = your.vds.host:51820
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
`;
  }

  async createPeer(userId: number, name: string): Promise<PeerEntity> {
    const user = await this.usersRepo.findOne({
      where: { telegramId: userId },
    });
    if (!user) {
      throw new Error("User not found");
    }

    const peer = this.repo.create({
      name,
      config: this.generateConfigStub(name, userId),
      user,
    });

    return this.repo.save(peer);
  }

  async getPeer(peerId: string): Promise<PeerEntity | null> {
    return this.repo.findOne({ where: { id: peerId }, relations: ["user"] });
  }

  async getUserPeers(userId: number): Promise<PeerEntity[]> {
    return this.repo.find({
      where: { user: { telegramId: userId } },
      relations: ["user"],
      order: { createdAt: "DESC" },
    });
  }

  async getAllPeers(): Promise<PeerEntity[]> {
    return this.repo.find({
      relations: ["user"],
      order: { createdAt: "DESC" },
    });
  }

  async deletePeer(peerId: string): Promise<boolean> {
    const result = await this.repo.delete({ id: peerId });
    return (result.affected || 0) > 0;
  }

  async deleteUserPeers(userId: number): Promise<void> {
    await this.repo.delete({ user: { telegramId: userId } });
  }

  async peerExists(peerId: string): Promise<boolean> {
    return this.repo.exist({ where: { id: peerId } });
  }
}
