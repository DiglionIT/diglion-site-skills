FROM node:24-alpine AS dependencias
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contract/package.json packages/contract/
COPY packages/config/package.json packages/config/
RUN npm ci --ignore-scripts

FROM dependencias AS compilado
COPY . .
RUN npm run build -w @skills/api

FROM node:24-alpine AS producao
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contract/package.json packages/contract/
COPY packages/config/package.json packages/config/
RUN npm ci --omit=dev --ignore-scripts -w @skills/api
COPY --from=compilado /app/apps/api/dist apps/api/dist
COPY conteudo conteudo
ENV CONTEUDO_DIR=/app/conteudo
ENV PORT=8080
USER node
EXPOSE 8080
CMD ["node", "apps/api/dist/server.js"]
