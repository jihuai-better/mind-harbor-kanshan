# Ready-to-deploy Dockerfile for ModelScope 创空间 (Port 7860) or Cloud Container
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=7860
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/src/clinical ./src/clinical
COPY --from=builder /app/src/data ./src/data
EXPOSE 7860
CMD ["npx", "tsx", "server/prodServer.ts"]
