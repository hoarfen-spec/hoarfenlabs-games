#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 4 ]; then
  echo "Uso: deploy_static_release.sh <slug> <versao> <source_dir> <title> [descricao]"
  exit 1
fi

SLUG="$1"
VERSION="$2"
SOURCE_DIR="$3"
TITLE="$4"
DESCRIPTION="${5:-Jogo estatico HoarfenLabs.}"

GAME_DIR="/srv/games/$SLUG"
RELEASE_DIR="$GAME_DIR/releases/$VERSION"
META_PATH="$GAME_DIR/meta.json"

mkdir -p "$RELEASE_DIR"
rm -rf "$RELEASE_DIR"/*
cp -R "$SOURCE_DIR"/. "$RELEASE_DIR"/
mkdir -p "$GAME_DIR/releases"
ln -sfn "$RELEASE_DIR" "$GAME_DIR/current"

python3 - "$META_PATH" "$SLUG" "$TITLE" "$DESCRIPTION" "$VERSION" <<'PY'
import json
import sys
from pathlib import Path

meta_path = Path(sys.argv[1])
slug = sys.argv[2]
title = sys.argv[3]
description = sys.argv[4]
version = sys.argv[5]

data = {
    "slug": slug,
    "title": title,
    "description": description,
    "type": "static",
    "spa": True,
    "current_version": version,
    "versions": []
}
if meta_path.exists():
    data.update(json.loads(meta_path.read_text(encoding="utf-8")))

versions = set(data.get("versions", []))
versions.add(version)
data["slug"] = slug
data["title"] = title
data["description"] = description
data["type"] = "static"
data["spa"] = True
data["current_version"] = version
def version_key(value: str):
    key = []
    for part in value.replace("-", ".").split("."):
        if part.isdigit():
            key.append((0, int(part)))
        else:
            key.append((1, part))
    return key

data["versions"] = sorted(versions, key=version_key)
meta_path.write_text(json.dumps(data, indent=2, ensure_ascii=True), encoding="utf-8")
PY

python3 /opt/games-gateway/scripts/render_gateway.py
docker compose -f /opt/games-gateway/docker-compose.yml restart caddy >/dev/null
echo "Static game $SLUG version $VERSION deployed."
