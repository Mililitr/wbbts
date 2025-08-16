# syntax=docker/dockerfile:1

FROM node:20-alpine as base
WORKDIR /app

# Install build dependencies
COPY package.json package-lock.json* ./
RUN npm ci || npm install --no-audit --no-fund

# Copy source
COPY tsconfig.json ./
COPY knexfile.ts ./
COPY migrations ./migrations
COPY src ./src

ENV NODE_ENV=production

CMD ["npm", "run", "start"]
