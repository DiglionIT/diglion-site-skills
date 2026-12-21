FROM node:24-alpine AS dependencias
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contract/package.json packages/contract/
COPY packages/config/package.json packages/config/
RUN npm ci --ignore-scripts

FROM dependencias AS compilado
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN npm run build -w @skills/web

FROM node:24-alpine AS producao
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=compilado /app/apps/web/.next/standalone ./
COPY --from=compilado /app/apps/web/.next/static apps/web/.next/static
COPY --from=compilado /app/apps/web/public apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
