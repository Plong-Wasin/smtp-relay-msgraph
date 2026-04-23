import { simpleParser } from "mailparser";
import type { SMTPServerDataStream, SMTPServerSession } from "smtp-server";
import type { SessionUser } from "../types/index.js";
import { getToken } from "../services/tokenCache.js";
import { sendMail } from "../services/graphClient.js";
import { buildGraphPayload } from "../services/mailBuilder.js";

type DataCallback = (err?: Error | null) => void;

export function onData(
  stream: SMTPServerDataStream,
  session: SMTPServerSession,
  callback: DataCallback
): void {
  const chunks: Buffer[] = [];

  stream.on("data", (chunk: Buffer) => chunks.push(chunk));
  stream.on("error", (err: Error) => callback(err));
  stream.on("end", () => {
    void handleEnd(Buffer.concat(chunks), session, callback);
  });
}

async function handleEnd(
  raw: Buffer,
  session: SMTPServerSession,
  callback: DataCallback
): Promise<void> {
  try {
    const envelope = session.envelope;
    const mailFrom = envelope.mailFrom;
    if (!mailFrom || typeof mailFrom === "boolean") {
      return callback(new Error("Missing MAIL FROM address"));
    }
    const senderAddress = mailFrom.address;

    const user = session.user as unknown as SessionUser;
    if (!user?.credentials) {
      return callback(new Error("Session missing credentials"));
    }

    const parsed = await simpleParser(raw);
    const payload = buildGraphPayload(parsed);
    const token = await getToken(user.credentials);
    await sendMail(token, senderAddress, payload);

    callback(null);
  } catch (err) {
    callback(err instanceof Error ? err : new Error(String(err)));
  }
}
