import type { ParsedMail, AddressObject } from "mailparser";
import type { GraphMessageBody, GraphEmailAddress, GraphAttachment } from "../types/index.js";

export function buildGraphPayload(parsed: ParsedMail): GraphMessageBody {
  return {
    message: {
      subject: parsed.subject ?? "",
      body: {
        contentType: parsed.html ? "HTML" : "Text",
        content: parsed.html || parsed.text || "",
      },
      toRecipients: toAddresses(parsed.to),
      ...(parsed.cc ? { ccRecipients: toAddresses(parsed.cc) } : {}),
      ...(parsed.bcc ? { bccRecipients: toAddresses(parsed.bcc) } : {}),
      ...(parsed.replyTo ? { replyTo: toAddresses(parsed.replyTo) } : {}),
      ...(parsed.attachments?.length
        ? { attachments: parsed.attachments.map(toAttachment) }
        : {}),
    },
    saveToSentItems: false,
  };
}

function toAddresses(addr: AddressObject | AddressObject[] | undefined): GraphEmailAddress[] {
  if (!addr) return [];
  const list = Array.isArray(addr) ? addr : [addr];
  return list.flatMap((a) =>
    a.value.map((v) => ({
      emailAddress: { address: v.address ?? "", ...(v.name ? { name: v.name } : {}) },
    }))
  );
}

function toAttachment(att: ParsedMail["attachments"][number]): GraphAttachment {
  return {
    "@odata.type": "#microsoft.graph.fileAttachment",
    name: att.filename ?? "attachment",
    contentType: att.contentType,
    contentBytes: att.content.toString("base64"),
  };
}
