# ElderConnect Frontend Production Multi-Stage Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Install client build dependencies
COPY package*.json ./
RUN npm ci

# Copy client source code
COPY . .

# Build production bundle with Vite
RUN npm run build

# Production web server stage
FROM nginx:alpine AS runner

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
