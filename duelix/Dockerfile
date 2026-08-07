FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY duelix-server.js ./duelix-server.js
COPY public ./public

ENV PORT=8100
EXPOSE 8100

CMD ["npm", "run", "start"]
