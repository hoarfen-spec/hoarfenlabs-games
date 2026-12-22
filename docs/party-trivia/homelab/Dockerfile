FROM node:22-bookworm-slim
WORKDIR /app
COPY docs/party-trivia/homelab/package.json ./package.json
RUN npm install --omit=dev
COPY docs/party-trivia/homelab/server.mjs ./server.mjs
COPY docs/party-trivia/playtest ./playtest
ENV PORT=8765
ENV STATIC_ROOT=/app/playtest
EXPOSE 8765
CMD ["node", "server.mjs"]
