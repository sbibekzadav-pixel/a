import { imageAssets } from '../data/assets';

const IMAGE_KEY_ALIASES: Record<string, keyof typeof imageAssets> = {
  ps5_big: 'ps5Big',
  ps5_small: 'ps5Small',
  station_stock: 'stationStock',
  'station-ps5-big': 'ps5Big',
  'station-ps5-small': 'ps5Small',
};

export function isUsablePhotoUri(uri?: string | null): uri is string {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:image/')
  );
}

export function resolveBundledImageKey(imageKey?: string): keyof typeof imageAssets {
  if (!imageKey) return 'logo';
  if (imageKey in imageAssets) return imageKey as keyof typeof imageAssets;
  const alias = IMAGE_KEY_ALIASES[imageKey];
  if (alias) return alias;
  return 'logo';
}

export function normalizePhotoUri(uri?: string): string | undefined {
  return isUsablePhotoUri(uri) ? uri.trim() : undefined;
}

/** Persist HTTPS URLs for sync; keep local URIs only when Firebase storage is not in use. */
export function photoUriForStorage(uri?: string, firebaseActive = true): string | undefined {
  const normalized = normalizePhotoUri(uri);
  if (!normalized) return undefined;
  if (normalized.startsWith('https://') || normalized.startsWith('http://')) return normalized;
  if (!firebaseActive) return normalized;
  return undefined;
}
