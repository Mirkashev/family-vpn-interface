import { DataSource } from "typeorm";
import { UsersService } from "./usersService";
import { PeersService } from "./peersService";
import { AllowedUsernamesService } from "./allowedUsernamesService";

export let usersService: UsersService;
export let peersService: PeersService;
export let allowedUsernamesService: AllowedUsernamesService;

export function initDbServices(dataSource: DataSource): void {
  usersService = new UsersService(dataSource);
  peersService = new PeersService(dataSource);
  allowedUsernamesService = new AllowedUsernamesService(dataSource);
}
