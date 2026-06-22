FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY .env.example .env

# Install dependencies
RUN npm install --production

# Copy application code
COPY src ./src
COPY prisma ./prisma

# Build Prisma
RUN npx prisma generate

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/v1/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["node", "src/server.js"]
