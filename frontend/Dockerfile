FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

ENV NPM_CONFIG_PREFIX=/app
RUN npm install

COPY . .

RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_PUBLIC_BACKEND_URL http://127.0.0.1:5001/api

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./

EXPOSE 3000

CMD ["npm", "start"]

