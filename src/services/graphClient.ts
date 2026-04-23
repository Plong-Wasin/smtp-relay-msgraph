import axios, { AxiosError } from "axios";
import type { GraphMessageBody } from "../types/index.js";

export async function sendMail(
  accessToken: string,
  senderUpn: string,
  payload: GraphMessageBody
): Promise<void> {
  const url = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(senderUpn)}/sendMail`;

  try {
    await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    const axErr = err as AxiosError<{ error?: { message?: string } }>;
    const msg = axErr.response?.data?.error?.message ?? axErr.message;
    throw new Error(`Graph API error: ${msg}`);
  }
}
