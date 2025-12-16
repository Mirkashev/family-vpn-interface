/**
 * Callback data structure for state machine navigation
 */
export type CallbackAction =
  | "main"
  | "peers_list"
  | "peer_detail"
  | "peer_delete"
  | "peer_download"
  | "users_manage"
  | "users_list"
  | "user_detail"
  | "user_delete"
  | "peer_create"
  | "user_create";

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
