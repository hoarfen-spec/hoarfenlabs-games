from __future__ import annotations

import json
import shutil
from html import escape
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[2]
GAME_HOSTING = REPO_ROOT / "game-hosting"
OUTPUT_DIR = GAME_HOSTING / "output" / "github-pages"
PREVIEWS_DIR = GAME_HOSTING / "output" / "previews"
STATIC_SOURCES = GAME_HOSTING / "static-sources"

ASCENDENTES_DIST = STATIC_SOURCES / "ascendentes"
DUELIX_SOLO_HTML = STATIC_SOURCES / "duelix-solo" / "index.html"


STATIC_GAMES = [
    {
        "slug": "ascendentes",
        "title": "Ascendentes",
        "description": "Estrategia cosmica com cidades portuguesas e brasileiras, pronta para jogar no browser.",
        "source_dir": ASCENDENTES_DIST,
        "spa": True,
        "type_label": "Static",
        "tagline": "Defesa, fusao e ascensao",
        "accent": "#7b61ff",
        "accent_soft": "rgba(123,97,255,0.18)",
        "accent_strong": "#ffd166",
        "panel": "#f1ecff",
        "icon": "⬢",
        "versions": [],
    },
    {
        "slug": "duelix-solo",
        "title": "Duelix Solo",
        "description": "Versao solo do Duelix, com draft rapido e identidade visual classica do leilao.",
        "source_html": DUELIX_SOLO_HTML,
        "spa": True,
        "type_label": "Static",
        "tagline": "Leilao tatico a solo",
        "accent": "#2f7d7a",
        "accent_soft": "rgba(47,125,122,0.18)",
        "accent_strong": "#d3a54a",
        "panel": "#eef4f1",
        "icon": "⚔",
        "versions": [],
    },
]


EXTERNAL_GAMES = [
    {
        "slug": "duelix-online",
        "title": "Duelix Online",
        "description": "Requer backend em tempo real. Mantem-se no homelab ou noutra hospedagem com WebSocket.",
        "url": "#",
        "type_label": "Backend",
        "tagline": "Precisa de servidor",
        "accent": "#3d7c79",
        "accent_soft": "rgba(61,124,121,0.16)",
        "accent_strong": "#d3a54a",
        "panel": "#eef4f1",
        "icon": "☍",
        "disabled": True,
    },
    {
        "slug": "family-rpg",
        "title": "Reis & Paulinos na Caverna do Dragao",
        "description": "Portal de GM e jogadores com progresso assíncrono. Requer API e base de dados.",
        "url": "#",
        "type_label": "Backend",
        "tagline": "Campanha partilhada",
        "accent": "#b65f38",
        "accent_soft": "rgba(182,95,56,0.20)",
        "accent_strong": "#e39f57",
        "panel": "#f6ecdc",
        "icon": "✦",
        "disabled": True,
    },
]


def fresh_dir(path: Path) -> None:
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True, exist_ok=True)


def ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def copy_tree(src: Path, dest: Path) -> None:
    ensure_dir(dest)
    for item in src.iterdir():
        target = dest / item.name
        if item.is_dir():
            shutil.copytree(item, target, dirs_exist_ok=True)
        else:
            shutil.copy2(item, target)


def preview_assets(slug: str) -> list[str]:
    asset_dir = PREVIEWS_DIR / slug
    if not asset_dir.exists():
        return []
    frames = sorted(path.name for path in asset_dir.iterdir() if path.suffix.lower() == ".png")
    return [f"assets/{slug}/{name}" for name in frames[:5]]


def deploy_static_games() -> list[dict]:
    published = []
    games_root = OUTPUT_DIR / "g"
    assets_root = OUTPUT_DIR / "assets"
    ensure_dir(games_root)
    ensure_dir(assets_root)

    for game in STATIC_GAMES:
        slug = game["slug"]
        game_dir = games_root / slug
        fresh_dir(game_dir)

        if "source_dir" in game:
            copy_tree(Path(game["source_dir"]), game_dir)
        else:
            shutil.copy2(Path(game["source_html"]), game_dir / "index.html")

        preview_dir = PREVIEWS_DIR / slug
        if preview_dir.exists():
            target_preview_dir = assets_root / slug
            fresh_dir(target_preview_dir)
            copy_tree(preview_dir, target_preview_dir)

        published.append(
            {
                **game,
                "url": f"./g/{slug}/",
                "public_url": f"/g/{slug}/",
                "preview_frames": preview_assets(slug),
                "current_version": detect_version(game_dir),
            }
        )
    return published


def detect_version(game_dir: Path) -> str:
    build_json = game_dir / "build.json"
    if build_json.exists():
        try:
            data = json.loads(build_json.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return "manual"
        return str(data.get("build", "manual"))
    return "manual"


def disabled_cards() -> list[dict]:
    cards = []
    for game in EXTERNAL_GAMES:
        cards.append(
            {
                **game,
                "preview_frames": preview_assets(game["slug"]),
                "current_version": "backend",
            }
        )
    return cards


def thumb_media(game: dict) -> str:
    previews = game.get("preview_frames", [])
    if previews:
        frames = "".join(
            f'<div class="thumb-frame" style="--frame-index:{index}; background-image:url(\'{escape(frame)}\')"></div>'
            for index, frame in enumerate(previews)
        )
        return f'<div class="thumb-media">{frames}</div>'
    return '<div class="thumb-fallback"></div>'


def card_markup(game: dict) -> str:
    button_label = "Abrir jogo" if not game.get("disabled") else "Precisa de backend"
    button_class = "button disabled" if game.get("disabled") else "button"
    button_href = "#" if game.get("disabled") else game["url"]
    link_open = '<div class="card-link">' if game.get("disabled") else f'<a class="card-link" href="{escape(game["url"])}">'
    link_close = "</div>" if game.get("disabled") else "</a>"
    live_markup = (
        "<p><strong>Live:</strong> publicado por pipeline automatica</p>"
        if not game.get("disabled")
        else "<p><strong>Live:</strong> manter no homelab ou mover para uma hospedagem com backend</p>"
    )
    return f"""
      <article class="card" style="--accent:{game['accent']}; --accent-soft:{game['accent_soft']}; --accent-strong:{game['accent_strong']}; --panel:{game['panel']};">
        {link_open}
          <div class="thumb">
            <div class="thumb-badge">{escape(game['type_label'])}</div>
            <div class="thumb-icon">{escape(game['icon'])}</div>
            {thumb_media(game)}
          </div>
        {link_close}
        <div class="card-body">
          <div class="eyebrow">{escape(game['tagline'])}</div>
          <h2>{escape(game['title'])}</h2>
          <p>{escape(game['description'])}</p>
          <div class="meta">
            <span>slug: {escape(game['slug'])}</span>
            <span>versao atual: {escape(game['current_version'])}</span>
          </div>
          {live_markup}
          <a class="{button_class}" href="{escape(button_href)}">{button_label}</a>
        </div>
      </article>
"""


def render_index(games: list[dict]) -> str:
    cards = "\n".join(card_markup(game) for game in games)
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
      .notice {{
        margin-top: 18px;
        padding: 14px 16px;
        border-radius: 18px;
        background: rgba(53,72,52,0.07);
        color: rgba(31,27,22,.76);
        line-height: 1.6;
      }}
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
      .thumb-fallback {{
        height: 150px;
        margin-top: 18px;
        border-radius: 22px;
        background:
          radial-gradient(circle at 50% 38%, rgba(255,255,255,0.82), rgba(255,255,255,0) 18%),
          linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.02));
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
      .thumb-frame:first-child {{ opacity: 1; }}
      @keyframes thumb-cycle {{
        0% {{ opacity: 0; transform: scale(1.06); }}
        4% {{ opacity: 1; }}
        16% {{ opacity: 1; transform: scale(1); }}
        20% {{ opacity: 0; transform: scale(1.02); }}
        100% {{ opacity: 0; transform: scale(1.02); }}
      }}
      .card-body {{ padding: 20px 20px 22px; }}
      .eyebrow {{ color: var(--accent); font-size: 0.75rem; font-weight: 700; letter-spacing: 0.28em; text-transform: uppercase; }}
      .card h2 {{ margin: 12px 0 10px; font-size: 1.7rem; line-height: 1.1; }}
      .card p {{ margin: 0 0 14px; line-height: 1.6; color: rgba(31,27,22,.78); word-break: break-word; }}
      .meta {{ display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }}
      .meta span {{ background: rgba(53,72,52,.08); border-radius: 999px; padding: 6px 10px; font-size: 0.8rem; }}
      a.button {{
        display: inline-block;
        text-decoration: none;
        background: var(--accent);
        color: #fff7ef;
        padding: 12px 18px;
        border-radius: 999px;
        font-weight: 700;
      }}
      a.button.disabled {{
        background: rgba(53,72,52,.24);
        color: rgba(31,27,22,.75);
        pointer-events: none;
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
          Este portal foi preparado para hosting estatico, com deploy automatico em cada push.
          Os jogos estaticos vivem aqui; os jogos com backend continuam a precisar de hospedagem propria.
        </p>
        <div class="hero-meta">
          <span>{len(games)} cartoes preparados</span>
          <span>deploy automatico por GitHub Actions</span>
          <span>pronto para crescer</span>
        </div>
        <div class="notice">
          Os cartoes marcados como backend ficam documentados aqui para a colecao nao se perder,
          mas o GitHub Pages so publica o que corre em static hosting.
        </div>
      </section>
      <section class="grid">
        {cards}
      </section>
      <footer>Crafted by HoarfenLabs™</footer>
    </main>
  </body>
</html>
"""


def write_nojekyll() -> None:
    (OUTPUT_DIR / ".nojekyll").write_text("", encoding="utf-8")


def write_manifest(games: list[dict]) -> None:
    manifest = {
        "generated_by": "build_github_pages.py",
        "games": [
            {
                "slug": game["slug"],
                "title": game["title"],
                "url": game["url"],
                "version": game["current_version"],
                "disabled": bool(game.get("disabled")),
            }
            for game in games
        ],
    }
    (OUTPUT_DIR / "games.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=True), encoding="utf-8")


def main() -> None:
    fresh_dir(OUTPUT_DIR)
    published = deploy_static_games()
    games = published + disabled_cards()
    (OUTPUT_DIR / "index.html").write_text(render_index(games), encoding="utf-8")
    write_nojekyll()
    write_manifest(games)


if __name__ == "__main__":
    main()
