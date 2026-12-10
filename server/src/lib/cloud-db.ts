import { dySDK } from '@open-dy/node-server-sdk';

export type IncomingHeaders = Record<string, string | string[] | undefined>;

const DATABASE_FORWARD_HEADERS = new Set([
  'x-tt-logid',
  'x-use-ppe',
  'x-tt-env',
  'x-tt-stress',
]);

function getDatabaseHeaders(incomingHeaders: IncomingHeaders): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const [name, rawValue] of Object.entries(incomingHeaders)) {
    const normalizedName = name.toLowerCase();
    if (!DATABASE_FORWARD_HEADERS.has(normalizedName)) continue;
    const value = Array.isArray(rawValue) ? rawValue[0] : rawValue;
    if (value?.trim()) headers[normalizedName] = value;
  }
  return headers;
}

export function getDatabase(
  domain: 'open' | 'closed',
  incomingHeaders: IncomingHeaders = {},
): ReturnType<typeof dySDK.database> {
  const headers = getDatabaseHeaders(incomingHeaders);
  const appEnv = process.env.APP_ENV;
  if (appEnv !== 'DEV') {
    return Object.keys(headers).length > 0
      ? dySDK.database({ headers })
      : dySDK.database();
  }

  const ticket = {
    open: process.env.DY_CLOUD_CENTER_RUNTIME_TICKET,
    closed: process.env.CLOSED_DOMAIN_DY_CLOUD_CENTER_RUNTIME_TICKET,
  }[domain];
  if (!ticket?.trim()) {
    throw new Error('missing cloud database context ticket');
  }
  headers['X-TT-CONTEXT-TICKET'] = ticket;
  return dySDK.database({ headers });
}
