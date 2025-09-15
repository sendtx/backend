FROM oven/bun:1.2.22-alpine AS builder
WORKDIR /app
COPY bun.lock package.json ./
RUN bun install --production --frozen-lockfile

FROM oven/bun:1.2.22-alpine
WORKDIR /app
COPY src/ package.json ./
COPY --from=builder /app/node_modules ./node_modules
CMD ["bun", "main.ts"]
