# GitHub Pages Setup

Este projeto ficou preparado para publicar automaticamente o hub estatico da HoarfenLabs em GitHub Pages.

## O que ja faz

- Gera um portal estatico em `game-hosting/output/github-pages`
- Publica automaticamente no GitHub Pages em cada push para `main`
- Inclui neste momento:
  - `Ascendentes`
  - `Duelix Solo`
- Mantem cartoes informativos para:
  - `Duelix Online`
  - `Reis & Paulinos na Caverna do Dragao`

## Ficheiros principais

- Workflow: `.github/workflows/deploy-github-pages.yml`
- Builder: `game-hosting/scripts/build_github_pages.py`

## Como ligar ao GitHub

1. Criar um repositório novo no GitHub.
2. Transformar esta pasta num repositório Git local.
3. Fazer o primeiro `push` para `main`.
4. No GitHub:
   - abrir `Settings`
   - abrir `Pages`
   - em `Source`, escolher `GitHub Actions`
5. Depois disso, cada novo `push` para `main` volta a publicar automaticamente.

## Limites atuais

- GitHub Pages publica apenas conteudo estatico.
- Jogos com backend nao vao funcionar aqui sem outra hospedagem para a API/WebSocket.

## Como acrescentar outro jogo estatico

Editar `game-hosting/scripts/build_github_pages.py` e adicionar mais uma entrada a `STATIC_GAMES`, apontando para:

- `source_dir` se o jogo ja vive numa pasta com `index.html`
- `source_html` se o jogo for um ficheiro unico HTML

Se houver thumbnails animados, colocar os PNGs em:

`game-hosting/output/previews/<slug>/`

## Fluxo normal daqui para a frente

1. Atualizar o jogo localmente.
2. Garantir que os thumbnails estao atualizados.
3. Fazer commit.
4. Fazer push.
5. GitHub Actions recompila o hub e publica tudo sozinho.
