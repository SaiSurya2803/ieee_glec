const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * The live site opens the admin panel only when GitHub sign-in is fully set up. Otherwise
 * the panel would fall back to editing files with no sign-in at all.
 */
export const isAdminReady =
  isDevelopment ||
  Boolean(
    process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO?.trim() &&
      process.env.KEYSTATIC_GITHUB_CLIENT_ID &&
      process.env.KEYSTATIC_GITHUB_CLIENT_SECRET &&
      (process.env.KEYSTATIC_SECRET?.length ?? 0) >= 32,
  );

const THIS_COMPUTER = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * In development there is no sign-in, and `next dev` also answers other devices on the same
 * Wi-Fi. Only accept edits made through an address of this computer.
 */
export function mayUseAdminApi(request: Request): boolean {
  if (!isAdminReady) return false;
  if (!isDevelopment) return true;
  const host = request.headers.get('host') ?? '';
  return THIS_COMPUTER.has(host.replace(/:\d+$/, ''));
}
