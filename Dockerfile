FROM node:24-bookworm-slim AS base
WORKDIR /app
COPY package.json bun.lock ./
RUN npm install --global bun@1.5.0

FROM base AS dependencies
RUN bun install --production --frozen-lockfile

FROM base AS build
RUN bun install --frozen-lockfile
COPY . .
RUN npm run lint && npm test
ARG FYTER_PUBLIC_ORIGIN
ARG FYTER_ALLOW_INDEXING=false
RUN npm run build
RUN ./node_modules/.bin/esbuild scripts/reconcile.ts --bundle --platform=node --format=esm --packages=external --outfile=/app/reconcile.js

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --chown=node:node --from=dependencies /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/package.json /app/reconcile.js ./
COPY --chown=node:node --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
