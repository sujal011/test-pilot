# ---------- Stage 1: Build ----------
FROM node:20-bookworm AS builder

WORKDIR /app

# install pnpm
RUN corepack enable

# clone repo
RUN git clone https://github.com/vercel-labs/agent-browser.git .

# install dependencies
RUN pnpm install --frozen-lockfile

# build project
RUN pnpm build
RUN pnpm build:native

# remove dev dependencies to reduce copy size
RUN pnpm prune --prod


# ---------- Stage 2: Runtime ----------
FROM mcr.microsoft.com/playwright:v1.58.2-noble

WORKDIR /app

# copy built app
COPY --from=builder /app /app

# optional: create clean CLI command
RUN ln -s /app/dist/cli.js /usr/local/bin/agent-browser

# install runtime assets if required
RUN agent-browser install || true

# run CLI
ENTRYPOINT ["node", "/app/dist/cli.js"]