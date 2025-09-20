FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

# Remove node_modules to ensure a clean install
RUN rm -rf node_modules
RUN npm install
# RUN npm install cors # Removed as npm install handles all dependencies

COPY . .

EXPOSE 5000

CMD ["node", "index.js"]



