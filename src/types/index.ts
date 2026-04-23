export interface ParsedCredentials {
  tenantId: string;
  clientId: string;
  clientSecret: string;
}

export interface SessionUser {
  credentials: ParsedCredentials;
}

export interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

export interface GraphEmailAddress {
  emailAddress: { address: string; name?: string };
}

export interface GraphAttachment {
  "@odata.type": "#microsoft.graph.fileAttachment";
  name: string;
  contentType: string;
  contentBytes: string;
}

export interface GraphMessageBody {
  message: {
    subject: string;
    body: { contentType: "HTML" | "Text"; content: string };
    toRecipients: GraphEmailAddress[];
    ccRecipients?: GraphEmailAddress[];
    bccRecipients?: GraphEmailAddress[];
    replyTo?: GraphEmailAddress[];
    attachments?: GraphAttachment[];
  };
  saveToSentItems: false;
}
