FROM node:20-alpine

WORKDIR /app

# Install only production dependencies (layer cached unless package files change)
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV PORT=3000
EXPOSE 3000

USER node
CMD ["node", "index.js"]
