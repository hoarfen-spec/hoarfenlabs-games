FROM node:22-bookworm-slim
WORKDIR /app
COPY docs/party-trivia/playtest/package.json ./package.json
RUN npm install --omit=dev
COPY docs/party-trivia/playtest/server.mjs ./server.mjs
COPY docs/party-trivia/playtest/http-api.mjs ./http-api.mjs
COPY docs/party-trivia/playtest/rooms.mjs ./rooms.mjs
COPY docs/party-trivia/playtest/db.mjs ./db.mjs
COPY docs/party-trivia/playtest/migrations ./migrations
COPY docs/party-trivia/playtest/public ./playtest
ENV PORT=8765
ENV STATIC_ROOT=/app/playtest
EXPOSE 8765
CMD ["node", "server.mjs"]
