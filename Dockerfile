FROM node:24-bookworm-slim

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY serve.mjs ./
COPY backend/server.mjs backend/pilot.mjs ./backend/
COPY backend/domain/ ./backend/domain/
COPY backend/staging/supabase-ca.crt ./backend/staging/
COPY frontend/ ./frontend/
COPY design-system/tokens.css ./design-system/

ARG REVISION
ENV NODE_ENV=production \
    PORT=8000 \
    ENTREVECINOS_HOST=0.0.0.0 \
    ENTREVECINOS_REVISION=${REVISION}

USER node
EXPOSE 8000
CMD ["node", "serve.mjs"]
