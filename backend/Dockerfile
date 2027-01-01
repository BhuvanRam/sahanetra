FROM node:20-alpine

WORKDIR /app

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

COPY backend/src ./src
COPY docs/specs/consent.md /docs/specs/consent.md

ENV PORT=443
ENV STORAGE=s3
ENV COOKIE_SECURE=true

EXPOSE 443

CMD ["node", "src/index.js"]
