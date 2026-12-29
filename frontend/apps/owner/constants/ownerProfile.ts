declare const process: { env: Record<string, string | undefined> };

const configuredOwnerDisplayName =
  (process.env.EXPO_PUBLIC_OWNER_DISPLAY_NAME ?? 'Shop Owner').trim() || 'Shop Owner';

export const ownerDisplayName = configuredOwnerDisplayName;
