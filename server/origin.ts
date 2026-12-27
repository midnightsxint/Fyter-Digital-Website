import { isIP } from 'node:net';
export function isApprovedProductionOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.pathname !== '/' ||
      parsed.search ||
      parsed.port ||
      host.endsWith('.') ||
      /\.(internal|lan|home|arpa)$/.test(host) ||
      parsed.hash ||
      !host.includes('.') ||
      isIP(host) ||
      host.endsWith('.localhost')
    )
      return null;
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}
