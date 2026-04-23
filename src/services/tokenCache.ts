import axios from "axios";
import NodeCache from "node-cache";
import type { ParsedCredentials, CachedToken } from "../types/index.js";

const cache = new NodeCache({ checkperiod: 120 });

export async function getToken(creds: ParsedCredentials): Promise<string> {
  const key = `${creds.tenantId}:${creds.clientId}:${creds.clientSecret}`;
  const cached = cache.get<CachedToken>(key);

  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return cached.accessToken;
  }

  const token = await fetchToken(creds);
  cache.set(key, token);
  return token.accessToken;
}

async function fetchToken(creds: ParsedCredentials): Promise<CachedToken> {
  const url = `https://login.microsoftonline.com/${creds.tenantId}/oauth2/v2.0/token`;

  const params = new URLSearchParams({
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
    scope: "https://graph.microsoft.com/.default",
    grant_type: "client_credentials",
  });

  const res = await axios.post<{ access_token: string; expires_in: number }>(
    url,
    params.toString(),
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );

  return {
    accessToken: res.data.access_token,
    expiresAt: Date.now() + (res.data.expires_in - 60) * 1000,
  };
}
