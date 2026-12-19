/**
 * The link a host shows as a QR code, and its recognition on the viewer's side.
 *
 * A hash rather than a path: there is no router, and the hash stays out of
 * `location.search`, which the Spotify callback parsing reads, so the OAuth redirect
 * URI is untouched. See docs/product/watching.md#join-link-and-qr.
 */
const JOIN_HASH = "#join";

/** Origin only — the link says nothing about the game, deck or host. */
export function joinUrl(origin: string): string {
  return `${origin}/${JOIN_HASH}`;
}

export function isJoinHash(hash: string): boolean {
  return hash === JOIN_HASH;
}

/**
 * Watching needs the microphone, which browsers give only to secure pages. A QR for any
 * other origin (plain HTTP, 127.0.0.1) would open a screen that cannot work.
 */
export function canShareJoinLink(origin: string): boolean {
  return origin.startsWith("https://");
}
