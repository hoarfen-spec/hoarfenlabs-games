#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 4 ]; then
  echo "Uso: register_proxy_game.sh <slug> <title> <upstream> <current_version> [descricao]"
  exit 1
fi

SLUG="$1"
TITLE="$2"
UPSTREAM="$3"
CURRENT_VERSION="$4"
DESCRIPTION="${5:-App HoarfenLabs com reverse proxy.}"

GAME_DIR="/srv/games/$SLUG"
META_PATH="$GAME_DIR/meta.json"

mkdir -p "$GAME_DIR/releases"

python3 - "$META_PATH" "$SLUG" "$TITLE" "$UPSTREAM" "$CURRENT_VERSION" "$DESCRIPTION" <<'PY'
import json
import sys
from pathlib import Path

meta_path = Path(sys.argv[1])
slug = sys.argv[2]
title = sys.argv[3]
upstream = sys.argv[4]
current_version = sys.argv[5]
description = sys.argv[6]

data = {
    "slug": slug,
    "title": title,
    "description": description,
    "type": "proxy",
    "upstream": upstream,
    "current_version": current_version,
    "versions": []
}
if meta_path.exists():
    data.update(json.loads(meta_path.read_text(encoding="utf-8")))

data["slug"] = slug
data["title"] = title
data["description"] = description
data["type"] = "proxy"
data["upstream"] = upstream
data["current_version"] = current_version
meta_path.write_text(json.dumps(data, indent=2, ensure_ascii=True), encoding="utf-8")
PY

python3 /opt/games-gateway/scripts/render_gateway.py
docker compose -f /opt/games-gateway/docker-compose.yml restart caddy >/dev/null
echo "Proxy game $SLUG registered."
