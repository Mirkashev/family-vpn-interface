import { Entity, PrimaryColumn, CreateDateColumn } from "typeorm";

@Entity({ name: "allowed_usernames" })
export class AllowedUsernameEntity {
  @PrimaryColumn({ type: "varchar", length: 255 })
  username!: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;
}
