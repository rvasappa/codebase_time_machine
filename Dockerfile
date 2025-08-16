FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies
RUN npm ci --only=production
RUN npm ci --prefix backend
RUN npm ci --prefix frontend

# Copy source code
COPY . .

# Build backend
RUN npm run build --prefix backend

# Build frontend
RUN npm run build --prefix frontend

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy built application
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/backend ./backend
COPY --from=builder /app/frontend/build ./frontend/build

# Install production dependencies only
RUN npm ci --only=production --prefix backend

# Create directories for repositories and logs
RUN mkdir -p /app/repositories /app/logs

# Set environment to production
ENV NODE_ENV=production

EXPOSE 5001

CMD ["npm", "start", "--prefix", "backend"]