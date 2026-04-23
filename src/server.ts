import { SMTPServer } from "smtp-server";
import { loadTls } from "./config.js";
import { onAuth } from "./handlers/onAuth.js";
import { onData } from "./handlers/onData.js";
import { Config } from "./config.js";

export function createServer(): SMTPServer {
  const { key, cert } = loadTls();

  return new SMTPServer({
    secure: false,
    key,
    cert,
    authMethods: ["PLAIN", "LOGIN"],
    allowInsecureAuth: false,
    size: 26_214_400,
    logger: Config.isDev,
    onAuth,
    onData,
  });
}
