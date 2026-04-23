import fs from "fs";
import path from "path";

const certsDir = path.resolve(process.cwd(), "certs");

export const Config = Object.freeze({
  port: parseInt(process.env["PORT"] ?? "587", 10),
  tlsKeyPath: process.env["TLS_KEY_PATH"] ?? path.join(certsDir, "server.key"),
  tlsCertPath: process.env["TLS_CERT_PATH"] ?? path.join(certsDir, "server.cert"),
  isDev: process.env["NODE_ENV"] !== "production",
});

export function loadTls(): { key: Buffer; cert: Buffer } {
  try {
    return {
      key: fs.readFileSync(Config.tlsKeyPath),
      cert: fs.readFileSync(Config.tlsCertPath),
    };
  } catch (err) {
    throw new Error(
      `TLS files not found at ${Config.tlsKeyPath} / ${Config.tlsCertPath}. ` +
        `Run scripts/gen-cert.sh or mount certs via volume.`
    );
  }
}
