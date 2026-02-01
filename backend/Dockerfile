# Build Stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install build dependencies for sharp/native modules
RUN apk add --no-cache python3 make g++

COPY package*.json ./

# Install all dependencies (including dev for building if needed, though mostly prod here)
# Sharp often needs rebuilding on Alpine
RUN npm ci

COPY . .

# Production Stage
FROM node:20-alpine

WORKDIR /app

# Install runtime dependencies
# RUN apk add --no-cache vips-dev # Uncomment if specific sharp libs needed

# Copy dependencies from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app .

# Create uploads directory and set permissions
RUN mkdir -p uploads/temp && \
    mkdir -p logs && \
    chown -R node:node /app

# Use non-root user
USER node

EXPOSE 5001

ENV NODE_ENV=production

CMD ["node", "server.js"]

