import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { PeerEntity } from "./Peer";

@Entity({ name: "users" })
export class UserEntity {
  @PrimaryColumn({ type: "bigint" })
  telegramId!: number;

  @Column({ type: "varchar", length: 255, nullable: true })
  username?: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @OneToMany(() => PeerEntity, (peer) => peer.user)
  peers?: PeerEntity[];
}
