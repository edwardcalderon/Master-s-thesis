FROM node:22-alpine AS web-build

WORKDIR /workspace
ENV EXPO_NO_TELEMETRY=1

COPY . .
RUN corepack enable \
    && corepack pnpm install --frozen-lockfile \
    && corepack pnpm --filter @tesis/app build

FROM ghcr.io/muchobien/pocketbase:0.42.3

COPY --from=web-build /workspace/apps/app/dist/ /pb_public/
COPY infra/pocketbase/pb_migrations/ /pb_migrations/
COPY infra/pocketbase/pb_hooks/ /pb_hooks/
COPY infra/pocketbase/platform-entrypoint.sh /usr/local/bin/platform-entrypoint.sh

RUN chmod 0755 /usr/local/bin/platform-entrypoint.sh

EXPOSE 8090
ENTRYPOINT ["/usr/local/bin/platform-entrypoint.sh"]
CMD ["--encryptionEnv", "PB_ENCRYPTION_KEY"]
