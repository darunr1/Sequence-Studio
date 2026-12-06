FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl ffmpeg fonts-dejavu-core tini && rm -rf /var/lib/apt/lists/* && npm install -g pnpm@9.15.0
WORKDIR /app
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1 FFMPEG_PATH=/usr/bin/ffmpeg
RUN pnpm install --frozen-lockfile && pnpm --filter @contentforge/database db:generate
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build AUTH_SECRET=build-only-placeholder-secret-at-least-32-characters ENCRYPTION_KEY=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= pnpm --filter @contentforge/web build
ENV NODE_ENV=production
EXPOSE 3000
ENTRYPOINT ["/usr/bin/tini","-g","--"]
CMD ["bash","infra/docker/start-beta.sh"]
