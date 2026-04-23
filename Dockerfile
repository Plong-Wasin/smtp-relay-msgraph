FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY scripts/gen-cert.sh ./scripts/gen-cert.sh
RUN chmod +x ./scripts/gen-cert.sh

EXPOSE 587

CMD ["sh", "-c", "CERTS_DIR=/app/certs ./scripts/gen-cert.sh && node dist/index.js"]
