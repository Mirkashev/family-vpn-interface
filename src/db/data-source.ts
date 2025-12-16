import "reflect-metadata";
import { DataSource } from "typeorm";
import { UserEntity } from "./entities/User";
import { PeerEntity } from "./entities/Peer";
import { AllowedUsernameEntity } from "./entities/AllowedUsername";

const isProd = process.env.NODE_ENV === "production";
const synchronize =
  process.env.TYPEORM_SYNC === "true" ||
  (!isProd && process.env.TYPEORM_SYNC !== "false");

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.POSTGRES_HOST || "db",
  port: parseInt(process.env.POSTGRES_PORT || "5432", 10),
  username: process.env.POSTGRES_USER || "family_vpn",
  password: process.env.POSTGRES_PASSWORD || "family_vpn_password",
  database: process.env.POSTGRES_DB || "family_vpn",
  entities: [UserEntity, PeerEntity, AllowedUsernameEntity],
  synchronize, // enable via TYPEORM_SYNC=true in dev; use migrations in prod
  logging: false,
});
