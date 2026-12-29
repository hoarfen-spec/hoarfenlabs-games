# Mestre Bitaites — homelab

LAN or anywhere: static host/controller, PIN rooms over HTTP (and WebSocket when this Node process is up), Postgres.

This agent cannot reach your Proxmox from the cloud VM. On the homelab:

```bash
cd docs/party-trivia/homelab
docker compose up --build -d
```

- Lobby: `http://<homelab-ip>:8765/`
- TV (creates a 6-digit code): `http://<homelab-ip>:8765/#tv`
- Phone (join with the code): `http://<homelab-ip>:8765/#p`
- Lab (um ecrã): `http://<homelab-ip>:8765/#table`
- Health: `http://<homelab-ip>:8765/health`

Default DB login is local-only (`bitaites` / `bitaites`). Change it before anything leaves the house network.

Without Docker:

```bash
cd docs/party-trivia/playtest
npm install
PORT=8765 npm start
```
