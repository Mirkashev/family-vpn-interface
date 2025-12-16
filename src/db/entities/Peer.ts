import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from "typeorm";
import { UserEntity } from "./User";

@Entity({ name: "peers" })
export class PeerEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "text" })
  config!: string;

  @ManyToOne(() => UserEntity, (user) => user.peers, {
    onDelete: "CASCADE",
  })
  user!: UserEntity;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;
}
