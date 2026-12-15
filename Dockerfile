FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache openssl libc6-compat

COPY package*.json ./
RUN npm ci --omit=dev

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

ENV NODE_ENV=production
ENV PORT=5000
ENV DATABASE_URL="file:/app/prisma/dev.db"

EXPOSE 5000

CMD ["sh", "-c", "npx prisma db push && npm start"]