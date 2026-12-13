# syntax=docker/dockerfile:1
# =============================================================================
# Wehadir frontend — Next.js standalone image (Coolify deploy)
#
# Build-time env: NEXT_PUBLIC_API_MODE and API_PROXY_TARGET are baked in during
# `next build` (NEXT_PUBLIC_* is inlined at build; rewrites() is evaluated at
# build too). Override via Coolify build args if the API URL ever changes.
# =============================================================================

FROM node:22-alpine AS deps
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false
COPY package.json package-lock.json ./
RUN npm ci --include=dev

FROM deps AS build
ARG NEXT_PUBLIC_API_MODE=real
ARG API_PROXY_TARGET=https://wehadir.fransbudi.my.id
ENV NEXT_PUBLIC_API_MODE=$NEXT_PUBLIC_API_MODE \
    API_PROXY_TARGET=$API_PROXY_TARGET \
    NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
WORKDIR /app
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
