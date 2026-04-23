import { createServer } from "./server.js";
import { Config } from "./config.js";

const server = createServer();

server.listen(Config.port, () => {
  console.log(`SMTP relay listening on port ${Config.port}`);
});

process.on("SIGTERM", () => server.close(() => process.exit(0)));
process.on("SIGINT", () => server.close(() => process.exit(0)));
