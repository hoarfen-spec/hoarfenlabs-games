from __future__ import annotations

import json
from html import escape
from pathlib import Path


ROOT = Path("/srv/games")
GATEWAY = Path("/opt/games-gateway")
GENERATED = GATEWAY / "generated"
ADMIN_DIR = GATEWAY / "admin"
ENV_PATH = GATEWAY / ".env"


def safe_name(value: str) -> str:
    return value.replace(".", "_").replace("-", "_")


def preview_assets(slug: str) -> list[str]:
    asset_dir = ADMIN_DIR / "assets" / slug
    if not asset_dir.exists():
        return []

    frames = sorted(
        [
            path.name
            for path in asset_dir.iterdir()
            if path.is_file() and path.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
        ]
    )
    return [f"/assets/{slug}/{name}" for name in frames[:5]]


def game_visuals(slug: str) -> dict[str, str]:
    presets = {
        "family-rpg": {
            "accent": "#b65f38",
            "accent_soft": "rgba(182,95,56,0.20)",
            "accent_strong": "#e39f57",
            "panel": "#f6ecdc",
            "icon": "✦",
            "tagline": "Fantasia familiar assincrona",
            "art": """
              <div class="sigil sigil-rpg">
                <div class="moon"></div>
                <div class="tower tower-left"></div>
                <div class="tower tower-right"></div>
                <div class="path"></div>
              </div>
            """,
        },
        "duelix": {
            "accent": "#2f7d7a",
            "accent_soft": "rgba(47,125,122,0.18)",
            "accent_strong": "#d3a54a",
            "panel": "#eef4f1",
            "icon": "⚔",
            "tagline": "Duelo tatico em tempo real",
            "art": """
              <div class="sigil sigil-duelix">
                <div class="coin"></div>
                <div class="blade blade-left"></div>
                <div class="blade blade-right"></div>
                <div class="spark spark-a"></div>
                <div class="spark spark-b"></div>
              </div>
            """,
        },
        "ascendentes": {
            "accent": "#7b61ff",
            "accent_soft": "rgba(123,97,255,0.18)",
            "accent_strong": "#ffd166",
            "panel": "#f1ecff",
            "icon": "⬢",
            "tagline": "Estratégia cósmica em cenários portugueses",
            "art": """
              <div class="sigil sigil-asc">
                <div class="coin"></div>
                <div class="orb orb-a"></div>
                <div class="orb orb-b"></div>
                <div class="orb orb-c"></div>
                <div class="ring ring-a"></div>
                <div class="ring ring-b"></div>
              </div>
            """,
        },
    }
    return presets.get(
        slug,
        {
            "accent": "#445843",
            "accent_soft": "rgba(68,88,67,0.16)",
            "accent_strong": "#b65f38",
            "panel": "#f5efe2",
            "icon": "◆",
            "tagline": "Experiencia HoarfenLabs",
            "art": """
              <div class="sigil sigil-default">
                <div class="coin"></div>
              </div>
            """,
        },
    )


def load_env() -> dict[str, str]:
    env: dict[str, str] = {}
    if not ENV_PATH.exists():
      return env
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        env[key.strip()] = value.strip()
    return env


def load_games() -> list[dict]:
    games: list[dict] = []
    if not ROOT.exists():
        return games
    for meta in sorted(ROOT.glob("*/meta.json")):
        try:
            data = json.loads(meta.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            continue
        data["_dir"] = meta.parent
        games.append(data)
    return sorted(games, key=lambda item: item.get("slug", ""))


def static_block(game: dict, domain: str | None) -> str:
    slug = game["slug"]
    current_root = f"/srv/games/{slug}/current"
    lines: list[str] = []

    if domain:
        lines.append(f"{slug}.{domain} {{")
        lines.append("  encode gzip zstd")
        for version in game.get("versions", []):
            matcher = f"release_{safe_name(slug)}_{safe_name(version)}"
            lines.append(f"  @{matcher} path /{version} /{version}/*")
            lines.append(f"  handle @{matcher} {{")
            lines.append(f"    uri strip_prefix /{version}")
            lines.append(f"    root * /srv/games/{slug}/releases/{version}")
            if game.get("spa", True):
                lines.append("    try_files {path} /index.html")
            lines.append("    file_server")
            lines.append("  }")
        lines.append("  handle {")
        lines.append(f"    root * {current_root}")
        if game.get("spa", True):
            lines.append("    try_files {path} /index.html")
        lines.append("    file_server")
        lines.append("  }")
        lines.append("}")
        lines.append("")

    return "\n".join(lines)


def proxy_block(game: dict, domain: str | None) -> str:
    if not domain:
        return ""
    slug = game["slug"]
    upstream = game["upstream"]
    return "\n".join(
        [
            f"{slug}.{domain} {{",
            "  encode gzip zstd",
            f"  reverse_proxy {upstream}",
            "}",
            "",
        ]
    )


def path_handle(game: dict) -> str:
    slug = game["slug"]
    if game["type"] == "static":
        current_matcher = f"current_{safe_name(slug)}"
        lines = [
            f"  @{current_matcher} path /g/{slug} /g/{slug}/*",
            f"  handle @{current_matcher} {{",
            f"    uri strip_prefix /g/{slug}",
            f"    root * /srv/games/{slug}/current",
        ]
        if game.get("spa", True):
            lines.append("    try_files {path} /index.html")
        lines.extend(["    file_server", "  }"])
        for version in game.get("versions", []):
            version_matcher = f"version_{safe_name(slug)}_{safe_name(version)}"
            lines.extend(
                [
                    f"  @{version_matcher} path /g/{slug}/versions/{version} /g/{slug}/versions/{version}/*",
                    f"  handle @{version_matcher} {{",
                    f"    uri strip_prefix /g/{slug}/versions/{version}",
                    f"    root * /srv/games/{slug}/releases/{version}",
                    "    try_files {path} /index.html" if game.get("spa", True) else "",
                    "    file_server",
                    "  }",
                ]
            )
        return "\n".join(line for line in lines if line)

    current_matcher = f"current_{safe_name(slug)}"
    lines = [
        f"  @{current_matcher} path /g/{slug} /g/{slug}/*",
        f"  handle @{current_matcher} {{",
    ]
    if not game.get("preserve_prefix", False):
        lines.append(f"    uri strip_prefix /g/{slug}")
    lines.extend(
        [
            f"    reverse_proxy {game['upstream']}",
            "  }",
        ]
    )
    return "\n".join(lines)


def render_caddy(games: list[dict], domain: str | None) -> str:
    chunks = [
        ":80 {",
        "  encode gzip zstd",
        "  root * /srv/admin",
    ]
    for game in games:
        chunks.append(path_handle(game))
    chunks.extend(["  file_server", "}", ""])

    for game in games:
        if game["type"] == "static":
            chunks.append(static_block(game, domain))
        elif game["type"] == "proxy":
            chunks.append(proxy_block(game, domain))

    return "\n".join(chunk for chunk in chunks if chunk is not None)


def render_admin(games: list[dict], domain: str | None, ip_fallback: str) -> str:
    cards: list[str] = []
    for game in games:
        slug = escape(game["slug"])
        title = escape(game.get("title", game["slug"]))
        description = escape(game.get("description", "Sem descricao."))
        current_version = escape(game.get("current_version", "n/a"))
        type_label = "App" if game["type"] == "proxy" else "Static"
        primary_url = f"/g/{slug}/"
        public_url = (
            f"http://{domain}/g/{slug}/" if domain else f"http://{ip_fallback}/g/{slug}/"
        )
        visuals = game_visuals(game["slug"])
        previews = preview_assets(game["slug"])
        version_links = []
        for version in game.get("versions", []):
            href = (
                f"/g/{slug}/versions/{version}/"
                if domain
                else f"http://{ip_fallback}/g/{slug}/versions/{version}/"
            )
            version_links.append(f'<a href="{escape(href)}">{escape(version)}</a>')
        versions_html = " | ".join(version_links) if version_links else "Sem arquivo web"
        if previews:
            preview_markup = "".join(
                f'<div class="thumb-frame" style="--frame-index:{index}; background-image:url(\'{escape(preview)}\')"></div>'
                for index, preview in enumerate(previews)
            )
            thumb_media = f'<div class="thumb-media">{preview_markup}</div>'
        else:
            thumb_media = f'<div class="thumb-art">{visuals["art"]}</div>'
        cards.append(
            f"""
        <article class="card" style="--accent:{visuals['accent']}; --accent-soft:{visuals['accent_soft']}; --accent-strong:{visuals['accent_strong']}; --panel:{visuals['panel']};">
          <a class="card-link" href="{escape(primary_url)}" aria-label="Abrir {title}">
            <div class="thumb">
              <div class="thumb-badge">{escape(type_label)}</div>
              <div class="thumb-icon">{escape(visuals['icon'])}</div>
              {thumb_media}
            </div>
          </a>
          <div class="card-body">
          <div class="eyebrow">{escape(visuals['tagline'])}</div>
          <h2>{title}</h2>
          <p>{description}</p>
          <div class="meta">
            <span>slug: {slug}</span>
            <span>versao atual: {current_version}</span>
          </div>
          <p><strong>Live:</strong> <a href="{escape(primary_url)}">{escape(public_url)}</a></p>
          <p><strong>Arquivo:</strong> {versions_html}</p>
          <a class="button" href="{escape(primary_url)}">Abrir jogo</a>
          </div>
        </article>
"""
        )

    if not cards:
        cards.append(
            """
        <article class="card">
          <div class="eyebrow">A preparar</div>
          <h2>Sem jogos registados ainda</h2>
          <p>Assim que o primeiro jogo for registado, esta pagina passa a ser gerada automaticamente.</p>
        </article>
"""
        )

    return f"""<!doctype html>
<html lang="pt">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>HoarfenLabs Game Hub</title>
    <style>
      :root {{
        color-scheme: light;
        --bg: #e9deca;
        --card: rgba(255,255,255,0.78);
        --line: rgba(53, 72, 52, 0.12);
        --ink: #1f1b16;
        --moss: #354834;
        --ember: #b25f3b;
        --gold: #d3a54a;
      }}
      * {{ box-sizing: border-box; }}
      body {{
        margin: 0;
        font-family: Georgia, "Times New Roman", serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top, rgba(211,165,74,0.14), transparent 24%),
          radial-gradient(circle at 80% 10%, rgba(68,88,67,0.14), transparent 20%),
          linear-gradient(180deg, #f7f0e3 0%, var(--bg) 100%);
        min-height: 100vh;
      }}
      main {{ max-width: 1180px; margin: 0 auto; padding: 42px 22px 88px; }}
      .hero {{
        position: relative;
        overflow: hidden;
        border: 1px solid var(--line);
        border-radius: 34px;
        background:
          linear-gradient(135deg, rgba(255,255,255,0.88), rgba(248,241,228,0.72)),
          linear-gradient(180deg, rgba(182,95,56,0.08), rgba(68,88,67,0.05));
        box-shadow: 0 24px 50px rgba(24, 18, 12, 0.08);
        padding: 34px 30px 34px;
      }}
      .hero:before {{
        content: "";
        position: absolute;
        right: -80px;
        top: -60px;
        width: 260px;
        height: 260px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(211,165,74,0.20), transparent 70%);
      }}
      h1 {{ font-size: clamp(2.6rem, 4vw, 4.2rem); margin: 10px 0 12px; line-height: 1.02; max-width: 8ch; }}
      p.lead {{ max-width: 760px; line-height: 1.8; margin: 0; color: rgba(31,27,22,.78); font-size: 1.05rem; }}
      .hero-meta {{ display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }}
      .hero-meta span {{ background: rgba(53,72,52,.08); border-radius: 999px; padding: 8px 12px; font-size: 0.82rem; }}
      .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 22px; margin-top: 26px; }}
      .card {{
        background: var(--card);
        border: 1px solid var(--line);
        border-radius: 30px;
        overflow: hidden;
        box-shadow: 0 16px 36px rgba(24, 18, 12, 0.08);
      }}
      .card-link {{ display: block; text-decoration: none; color: inherit; }}
      .thumb {{
        position: relative;
        min-height: 220px;
        padding: 20px;
        background:
          radial-gradient(circle at top left, var(--accent-soft), transparent 38%),
          linear-gradient(180deg, var(--panel), rgba(255,255,255,0.82));
        border-bottom: 1px solid rgba(31,27,22,.08);
      }}
      .thumb-badge {{
        display: inline-flex;
        border-radius: 999px;
        background: rgba(255,255,255,0.78);
        border: 1px solid rgba(31,27,22,.08);
        padding: 7px 10px;
        font-size: 0.72rem;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        font-weight: 700;
        color: var(--accent);
      }}
      .thumb-icon {{
        position: absolute;
        top: 18px;
        right: 18px;
        width: 42px;
        height: 42px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: rgba(255,255,255,0.72);
        color: var(--accent);
        font-size: 1.35rem;
        border: 1px solid rgba(31,27,22,.08);
      }}
      .thumb-art {{
        position: relative;
        height: 150px;
        margin-top: 18px;
      }}
      .thumb-media {{
        position: relative;
        height: 150px;
        margin-top: 18px;
        border-radius: 22px;
        overflow: hidden;
        background: linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02));
      }}
      .thumb-media:after {{
        content: "";
        position: absolute;
        inset: 0;
        background:
          linear-gradient(180deg, rgba(16,13,10,0.10), rgba(16,13,10,0.28)),
          linear-gradient(0deg, rgba(255,255,255,0.05), rgba(255,255,255,0));
        pointer-events: none;
      }}
      .thumb-frame {{
        position: absolute;
        inset: 0;
        background-position: center;
        background-size: cover;
        background-repeat: no-repeat;
        opacity: 0;
        transform: scale(1.04);
        animation: thumb-cycle 25s infinite;
        animation-delay: calc(var(--frame-index) * 5s);
      }}
      .thumb-frame:first-child {{
        opacity: 1;
      }}
      .sigil {{
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: 22px;
        overflow: hidden;
        background:
          linear-gradient(180deg, rgba(255,255,255,0.30), rgba(255,255,255,0.00)),
          linear-gradient(180deg, rgba(31,27,22,0.04), rgba(31,27,22,0.01));
      }}
      .moon, .coin {{
        position: absolute;
        left: 50%;
        top: 16px;
        transform: translateX(-50%);
        width: 54px;
        height: 54px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, #fff5cf, var(--accent-strong));
        box-shadow: 0 0 24px rgba(211,165,74,0.35);
      }}
      .tower, .blade, .spark, .path {{
        position: absolute;
      }}
      .tower {{
        bottom: 24px;
        width: 42px;
        border-radius: 16px 16px 4px 4px;
        background: linear-gradient(180deg, rgba(255,255,255,0.8), var(--accent));
      }}
      .tower:before {{
        content: "";
        position: absolute;
        top: -14px;
        left: 7px;
        width: 0;
        height: 0;
        border-left: 14px solid transparent;
        border-right: 14px solid transparent;
        border-bottom: 18px solid var(--accent-strong);
      }}
      .tower-left {{ left: 54px; height: 88px; }}
      .tower-right {{ right: 54px; height: 76px; }}
      .path {{
        left: 50%;
        bottom: -8px;
        transform: translateX(-50%);
        width: 120px;
        height: 110px;
        background: radial-gradient(ellipse at center, rgba(245,232,205,0.95), rgba(245,232,205,0) 72%);
      }}
      .blade {{
        bottom: 18px;
        width: 16px;
        height: 104px;
        background: linear-gradient(180deg, #ffffff, var(--accent-strong));
        border-radius: 18px;
        box-shadow: 0 0 18px rgba(211,165,74,0.18);
      }}
      .blade:before {{
        content: "";
        position: absolute;
        left: -12px;
        bottom: 16px;
        width: 40px;
        height: 8px;
        border-radius: 999px;
        background: var(--accent);
      }}
      .blade-left {{ left: 38%; transform: rotate(-26deg); transform-origin: bottom center; }}
      .blade-right {{ right: 38%; transform: rotate(26deg); transform-origin: bottom center; }}
      .spark {{
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--accent-strong);
        box-shadow: 0 0 18px rgba(211,165,74,0.4);
      }}
      .spark-a {{ left: calc(50% - 8px); top: 68px; }}
      .spark-b {{ left: calc(50% + 14px); top: 88px; width: 8px; height: 8px; }}
      .orb, .ring {{
        position: absolute;
        border-radius: 50%;
      }}
      .orb {{
        width: 26px;
        height: 26px;
        background: radial-gradient(circle at 30% 30%, #ffffff, var(--accent));
        box-shadow: 0 0 18px color-mix(in srgb, var(--accent) 40%, transparent);
      }}
      .orb-a {{ left: 24%; top: 88px; }}
      .orb-b {{ right: 24%; top: 78px; }}
      .orb-c {{ left: calc(50% - 13px); bottom: 24px; background: radial-gradient(circle at 30% 30%, #fff8dd, var(--accent-strong)); }}
      .ring {{
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        border: 2px solid rgba(123,97,255,0.22);
      }}
      .ring-a {{ width: 150px; height: 150px; }}
      .ring-b {{ width: 92px; height: 92px; border-color: rgba(255,209,102,0.34); }}
      @keyframes thumb-cycle {{
        0% {{ opacity: 0; transform: scale(1.06); }}
        4% {{ opacity: 1; }}
        16% {{ opacity: 1; transform: scale(1); }}
        20% {{ opacity: 0; transform: scale(1.02); }}
        100% {{ opacity: 0; transform: scale(1.02); }}
      }}
      .card-body {{ padding: 20px 20px 22px; }}
      .eyebrow {{ color: var(--accent, var(--ember)); font-size: 0.75rem; font-weight: 700; letter-spacing: 0.28em; text-transform: uppercase; }}
      .card h2 {{ margin: 12px 0 10px; font-size: 1.7rem; line-height: 1.1; }}
      .card p {{ margin: 0 0 14px; line-height: 1.6; color: rgba(31,27,22,.78); word-break: break-word; }}
      .meta {{ display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }}
      .meta span {{ background: rgba(53,72,52,.08); border-radius: 999px; padding: 6px 10px; font-size: 0.8rem; }}
      a.button {{
        display: inline-block;
        text-decoration: none;
        background: var(--accent, var(--ember));
        color: #fff7ef;
        padding: 12px 18px;
        border-radius: 999px;
        font-weight: 700;
      }}
      footer {{ margin-top: 38px; color: rgba(31,27,22,.58); font-size: 0.9rem; }}
      @media (max-width: 720px) {{
        main {{ padding: 28px 14px 72px; }}
        .hero {{ padding: 24px 20px 24px; }}
        h1 {{ max-width: 12ch; }}
      }}
    </style>
  </head>
  <body>
    <main>
      <section class="hero">
        <div class="eyebrow">HoarfenLabs</div>
        <h1>Escolhe a proxima aventura</h1>
        <p class="lead">
          Este e o portal central dos teus jogos no homelab. Cada cartao leva-te
          diretamente para o respetivo mundo, com espaco para cresceres a colecao
          a medida que novos projetos entram em cena.
        </p>
        <div class="hero-meta">
          <span>{len(games)} jogos ativos</span>
          <span>hub central por caminho</span>
          <span>pronto para novas releases</span>
        </div>
      </section>
      <section class="grid">
        {''.join(cards)}
      </section>
      <footer>Crafted by HoarfenLabs™</footer>
    </main>
  </body>
</html>
"""


def main() -> None:
    env = load_env()
    domain = env.get("BASE_DOMAIN") or None
    ip_fallback = env.get("FALLBACK_HOST", "192.168.0.220")
    games = load_games()
    GENERATED.mkdir(parents=True, exist_ok=True)
    ADMIN_DIR.mkdir(parents=True, exist_ok=True)
    (GENERATED / "games.caddy").write_text(render_caddy(games, domain), encoding="utf-8")
    (ADMIN_DIR / "index.html").write_text(render_admin(games, domain, ip_fallback), encoding="utf-8")


if __name__ == "__main__":
    main()
