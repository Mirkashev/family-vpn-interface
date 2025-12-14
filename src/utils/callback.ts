import { CallbackData, CallbackAction } from "../types";

/**
 * Parse callback data string to CallbackData object
 * Format: action:peerId:userId:page
 */
export function parseCallbackData(data: string): CallbackData | null {
  try {
    const parts = data.split(":");
    if (parts.length < 1) {
      return null;
    }

    const action = parts[0] as CallbackAction;
    const result: CallbackData = { action };

    if (parts[1]) {
      result.peerId = parts[1];
    }
    if (parts[2]) {
      result.userId = parseInt(parts[2], 10);
      if (isNaN(result.userId)) {
        return null;
      }
    }
    if (parts[3]) {
      result.page = parseInt(parts[3], 10);
      if (isNaN(result.page)) {
        return null;
      }
    }

    return result;
  } catch {
    return null;
  }
}

/**
 * Build callback data string from CallbackData object
 */
export function buildCallbackData(data: CallbackData): string {
  const parts: string[] = [data.action];

  if (data.peerId) {
    parts.push(data.peerId);
  } else {
    parts.push("");
  }

  if (data.userId !== undefined) {
    parts.push(data.userId.toString());
  } else {
    parts.push("");
  }

  if (data.page !== undefined) {
    parts.push(data.page.toString());
  }

  return parts.join(":");
}

/**
 * Validate callback data (type guard)
 */
export function isValidCallbackData(
  data: CallbackData | null
): data is CallbackData {
  if (!data) {
    return false;
  }

  // Validate action
  const validActions: CallbackAction[] = [
    "main",
    "peers_list",
    "peer_detail",
    "peer_delete",
    "peer_download",
    "users_manage",
    "users_list",
    "user_detail",
    "user_delete",
    "peer_create",
    "user_create",
  ];

  if (!validActions.includes(data.action)) {
    return false;
  }

  // Validate peerId if present
  if (data.peerId !== undefined && (!data.peerId || data.peerId.length === 0)) {
    return false;
  }

  // Validate userId if present
  if (data.userId !== undefined && (isNaN(data.userId) || data.userId <= 0)) {
    return false;
  }

  // Validate page if present
  if (data.page !== undefined && (isNaN(data.page) || data.page < 0)) {
    return false;
  }

  return true;
}
