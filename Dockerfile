# ---------------- Base Image ----------------
FROM node:22-alpine AS base
RUN npm install -g pnpm@latest

# ---------------- Dependencies ----------------
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package*.json ./
RUN pnpm install

# ---------------- Builder ----------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build Next.js
RUN pnpm run build

# Compile server.ts (and lib) separately
RUN npx tsc server.ts --outDir dist
RUN npx tsc lib/**/*.ts --outDir dist/lib
RUN npx tsc -p tsconfig.server.json

# ---------------- Runner ----------------
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy Next.js standalone build
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy compiled server + lib
COPY --from=builder --chown=nextjs:nodejs /app/dist ./dist

USER nextjs

EXPOSE 3000
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "dist/server.js"]
