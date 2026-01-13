# Use official Node.js runtime as parent image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies (only production)
RUN npm ci --only=production

# Rebuild sharp for Alpine Linux (if needed)
# Sharp often needs specific platform binaries
RUN npm install sharp

# Copy the rest of the application code
COPY . .

# Create uploads directory
RUN mkdir -p uploads/temp

# Expose the API port
EXPOSE 5001

# Set enviroment to production by default
ENV NODE_ENV=production

# Start the server
CMD ["node", "server.js"]
