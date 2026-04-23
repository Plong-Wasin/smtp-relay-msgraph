import type { SMTPServerAuthentication, SMTPServerAuthenticationResponse, SMTPServerSession } from "smtp-server";
import type { SessionUser } from "../types/index.js";

type AuthCallback = (
  err: Error | null | undefined,
  response?: SMTPServerAuthenticationResponse
) => void;

export function onAuth(
  auth: SMTPServerAuthentication,
  _session: SMTPServerSession,
  callback: AuthCallback
): void {
  if (auth.method !== "PLAIN" && auth.method !== "LOGIN") {
    return callback(new Error("Unsupported auth method"));
  }

  const username = auth.username ?? "";
  const password = auth.password ?? "";

  const colonIdx = username.indexOf(":");
  if (colonIdx === -1) {
    return callback(new Error("Invalid credentials format: username must be tenant_id:client_id"));
  }

  const tenantId = username.slice(0, colonIdx).trim();
  const clientId = username.slice(colonIdx + 1).trim();
  const clientSecret = password.trim();

  if (!tenantId || !clientId || !clientSecret) {
    return callback(new Error("Invalid credentials format: tenant_id, client_id, and client_secret are required"));
  }

  const user: SessionUser = { credentials: { tenantId, clientId, clientSecret } };
  callback(null, { user: user as unknown as string });
}
