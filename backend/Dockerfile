FROM node:22-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json ./
COPY core/package.json ./core/
COPY backend/package.json ./backend/
RUN npm ci
COPY core ./core
RUN npm run build -w core
COPY backend ./backend
RUN npm run build -w backend

FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
COPY core/package.json ./core/
COPY backend/package.json ./backend/
RUN npm ci --omit=dev
COPY --from=builder /app/core/dist ./core/dist
COPY --from=builder /app/backend/dist ./backend/dist
ENV PORT=80
EXPOSE 80
CMD ["node", "backend/dist/index.js"]
