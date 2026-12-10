# Playwright Automation Framework Dockerfile
# Multi-stage build for minimal image size

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install Playwright browsers
RUN npm install -g playwright && \
    playwright install chromium firefox webkit --ignore-gpu && \
    rm -rf /root/.cache

# Copy dependencies from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy application code
COPY . .

# Create screenshots directory
RUN mkdir -p test-results screenshots

# Set environment variables
ENV NODE_ENV=test
ENV HEADLESS=true
ENV BASE_URL=https://www.saucedemo.com

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (res) => { process.exit(res.statusCode === 200 ? 0 : 1); }).on('error', () => { process.exit(1); });"

# Run tests
CMD ["npx", "playwright", "test"]

LABEL maintainer="SDET Team"
LABEL description="Playwright Automation Framework for E2E Testing"
LABEL version="1.0.0"