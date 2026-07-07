# ─── Stage 1: Build frontend ────────────────────────
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY src/frontend/package.json src/frontend/bun.lock* ./
RUN npm install --frozen-lockfile 2>/dev/null || npm install
COPY src/frontend/ ./
RUN npx vite build --outDir dist

# ─── Stage 2: Runtime ───────────────────────────────
FROM oven/bun:1 AS runtime
WORKDIR /app

# Backend deps
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile --production

# Backend source
COPY src/backend/ ./src/backend/
COPY src/shared/ ./src/shared/

# Frontend build artifacts
COPY --from=frontend-build /app/frontend/dist ./src/frontend/dist/

# Volume for persistent SQLite data
VOLUME ["/app/data"]

EXPOSE 3000
CMD ["bun", "run", "src/backend/index.ts"]
