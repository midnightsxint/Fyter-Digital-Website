FROM node:24-bookworm-slim AS build
WORKDIR /app
ARG FYTER_BUILD_REVISION
ARG FYTER_PUBLIC_ORIGIN
ARG FYTER_ALLOW_INDEXING=false
# BuildKit binds the allowlisted source read-only. Keep dependencies and caches out of intermediate layers.
RUN --mount=type=bind,target=/source --mount=type=secret,id=proxy_ca \
    set -eu; \
    if [ -f /run/secrets/proxy_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/proxy_ca; fi; \
    cp -R /source/. .; \
    npm install --global bun@1.5.0; \
    bun install --frozen-lockfile; \
    npm run lint && npm test || exit 1; \
    npm run build; \
    ./node_modules/.bin/esbuild scripts/reconcile.ts --bundle --platform=node --format=esm --packages=external --outfile=/app/reconcile.js; \
    mkdir /runtime; cp package.json bun.lock /runtime/; \
    cd /runtime; bun install --production --frozen-lockfile; \
    rm -rf /app/node_modules /root/.bun/install/cache /root/.npm
FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --chown=node:node --from=build /runtime/node_modules ./node_modules
COPY --chown=node:node --from=build /app/package.json /app/reconcile.js ./
COPY --chown=node:node --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
