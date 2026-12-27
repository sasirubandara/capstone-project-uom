# Build the browser client with the same locked dependency tree used by CI.
FROM node:24-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build -- --configuration production

# Single-origin, non-root demo runtime; no Angular dev server or dev dependencies.
FROM node:24-bookworm-slim AS runtime
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && mkdir -p /data && chown node:node /data
COPY backend/ ./backend/
COPY knexfile.js ./
COPY scripts/init-demo.cjs ./scripts/init-demo.cjs
COPY --from=frontend-build /app/frontend/dist/capstone-frontend/browser ./frontend/dist/capstone-frontend/browser
ENV NODE_ENV=production APP_HOST=0.0.0.0 APP_ALLOW_CONTAINER_BIND=1 APP_PORT=8080 APP_DB_PATH=/data/db.sqlite
USER node
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=3 CMD ["node", "-e", "fetch('http://127.0.0.1:8080/api/health',{signal:AbortSignal.timeout(3000)}).then(r=>{if(!r.ok)process.exitCode=1}).catch(()=>{process.exitCode=1})"]
CMD ["node", "backend/index.js"]
