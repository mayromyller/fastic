export const USER_NAME_MAX_LENGTH = 24;

export function normalizeUserName(rawName: string): string {
  return rawName.trim();
}
