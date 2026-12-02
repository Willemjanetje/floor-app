export function resolvePreviewApiUrl(input: {
  webOrigin?: string | null;
  hostUri?: string | null;
  configuredUrl?: string | null;
}): string | undefined {
  const webOrigin = httpOrigin(input.webOrigin);
  if (webOrigin) return webOrigin;

  const host = input.hostUri?.trim().replace(/^https?:\/\//, '');
  if (host) {
    const hostAndPort = host.split('/')[0] ?? host;
    if (hostAndPort.includes('exp.direct')) {
      return `https://${hostAndPort.split(':')[0]}`;
    }
    return `http://${hostAndPort}`;
  }

  const configured = input.configuredUrl?.trim().replace(/\/$/, '');
  return configured || undefined;
}

function httpOrigin(value?: string | null): string | undefined {
  const origin = value?.trim().replace(/\/$/, '');
  if (!origin || !origin.startsWith('http')) return undefined;
  return origin;
}
