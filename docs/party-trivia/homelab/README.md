# Mestre Bitaites — homelab

LAN playtest: static host/controller plus a WebSocket room relay and Postgres.

This agent cannot reach your Proxmox from the cloud VM. On the homelab:

```bash
cd docs/party-trivia/homelab
docker compose up --build -d
```

- Lobby: `http://<homelab-ip>:8765/`
- TV: `http://<homelab-ip>:8765/#tv`
- Phone: `http://<homelab-ip>:8765/#p`
- Lab (um ecrã): `http://<homelab-ip>:8765/#table`
- Health: `http://<homelab-ip>:8765/health`

Default DB login is local-only (`bitaites` / `bitaites`). Change it before anything leaves the house network.

Without Docker:

```bash
cd docs/party-trivia/homelab
npm install
PORT=8765 node server.mjs
```
