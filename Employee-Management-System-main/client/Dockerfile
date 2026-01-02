# Build stage
FROM node:24-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build arguments for environment variables
ARG VITE_EMPLOYEE_API=http://localhost:5000
ENV VITE_EMPLOYEE_API=$VITE_EMPLOYEE_API

# Build the application
RUN npm run build

# Production stage
FROM node:24-alpine

WORKDIR /app

# Install serve to run the built app
RUN npm install -g serve

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy built files from builder stage
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

USER nodejs

# Expose port
EXPOSE 5173

# Health check (serve runs on port 3000 by default, but we specify 5173)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5173/', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Serve the built application
CMD ["serve", "-s", "dist", "-l", "5173"]

