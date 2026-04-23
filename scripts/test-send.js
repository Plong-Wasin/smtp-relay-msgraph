#!/usr/bin/env node
// Usage: node scripts/test-send.js
// Required env vars: TENANT_ID, CLIENT_ID, CLIENT_SECRET, FROM, TO
// Optional: RELAY_HOST (default: localhost), RELAY_PORT (default: 587)

const nodemailer = require("nodemailer");

function requireEnv(name) {
  const val = process.env[name];
  if (!val) { console.error(`Missing env var: ${name}`); process.exit(1); }
  return val;
}

const tenantId     = requireEnv("TENANT_ID");
const clientId     = requireEnv("CLIENT_ID");
const clientSecret = requireEnv("CLIENT_SECRET");
const from         = requireEnv("FROM");
const to           = requireEnv("TO");
const host         = process.env.RELAY_HOST ?? "localhost";
const port         = parseInt(process.env.RELAY_PORT ?? "587", 10);

const transport = nodemailer.createTransport({
  host,
  port,
  secure: false,
  requireTLS: true,
  tls: { rejectUnauthorized: false },
  auth: {
    user: `${tenantId}:${clientId}`,
    pass: clientSecret,
  },
});

transport.sendMail({
  from,
  to,
  subject: "SMTP Relay Test",
  text: `Test email sent at ${new Date().toISOString()}`,
}).then(info => {
  console.log("Sent:", info.messageId);
}).catch(err => {
  console.error("Failed:", err.message);
  process.exit(1);
});
