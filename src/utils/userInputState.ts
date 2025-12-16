/**
 * Utility for managing user input state (e.g., waiting for username input)
 */

const waitingForUsernameInput = new Map<number, boolean>();

export function setWaitingForUsername(userId: number, waiting: boolean): void {
  if (waiting) {
    waitingForUsernameInput.set(userId, true);
  } else {
    waitingForUsernameInput.delete(userId);
  }
}

export function isWaitingForUsername(userId: number): boolean {
  return waitingForUsernameInput.has(userId);
}
