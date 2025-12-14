/**
 * User entity
 * In future: will be stored in database
 */
export interface User {
  telegramId: number;
  username?: string;
  createdAt: Date;
}

/**
 * Peer (WireGuard config) entity
 * In future: will be stored in database and synced with WireGuard
 */
export interface Peer {
  id: string;
  name: string;
  userId: number; // Telegram ID of the user who owns this peer
  config: string; // WireGuard config content
  createdAt: Date;
  // Future fields:
  // publicKey: string;
  // privateKey: string;
  // endpoint: string;
  // allowedIPs: string;
}

/**
 * Callback data structure for state machine navigation
 */
export type CallbackAction =
  | 'main'
  | 'peers_list'
  | 'peer_detail'
  | 'peer_delete'
  | 'peer_download'
  | 'users_manage'
  | 'users_list'
  | 'user_detail'
  | 'user_delete'
  | 'peer_create'
  | 'user_create';

export interface CallbackData {
  action: CallbackAction;
  peerId?: string;
  userId?: number;
  page?: number; // For pagination
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  page: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

