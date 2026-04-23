#!/bin/sh
set -e

CERTS_DIR="${CERTS_DIR:-/app/certs}"
mkdir -p "$CERTS_DIR"

if [ -f "$CERTS_DIR/server.key" ] && [ -f "$CERTS_DIR/server.cert" ]; then
  echo "Certificates already exist, skipping generation."
  exit 0
fi

echo "Generating self-signed TLS certificate..."
openssl req -x509 -newkey rsa:4096 -nodes \
  -keyout "$CERTS_DIR/server.key" \
  -out "$CERTS_DIR/server.cert" \
  -days 3650 \
  -subj "/CN=smtp-relay"

echo "Certificate generated at $CERTS_DIR"
