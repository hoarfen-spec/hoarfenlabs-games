# Netlify Setup

Este projeto ficou preparado para publicar automaticamente o hub estatico da HoarfenLabs em Netlify usando GitHub Actions.

## O que ja faz

- Gera um portal estatico em `game-hosting/output/github-pages`
- Faz deploy automatico para Netlify em cada `push` para `main`
- Publica neste momento:
  - `Ascendentes`
  - `Duelix Solo`
- Mantem cartoes informativos para:
  - `Duelix Online`
  - `Reis & Paulinos na Caverna do Dragao`

## Ficheiros principais

- Workflow: `.github/workflows/deploy-netlify.yml`
- Builder: `game-hosting/scripts/build_github_pages.py`

## O que tens de configurar uma vez

1. Criar um site novo no Netlify.
2. Ir a `Site configuration > General` e copiar o `Site ID`.
3. Criar um `Personal access token` no Netlify.
4. No GitHub, abrir o repositório e ir a `Settings > Secrets and variables > Actions`.
5. Criar estes dois secrets:
   - `NETLIFY_AUTH_TOKEN`
   - `NETLIFY_SITE_ID`

## Como fica o fluxo

1. Atualizas os jogos estaticos dentro do repositório.
2. Fazes `commit`.
3. Fazes `push` para `main`.
4. O GitHub Actions recompila o portal.
5. O workflow publica a nova versao no Netlify automaticamente.

## Limites atuais

- Netlify, nesta configuracao, recebe apenas conteudo estatico.
- Jogos com backend continuam a precisar de outra hospedagem.

## Fontes estaticas dentro do repo

Para o workflow correr fora do teu PC, as fontes publicadas ficaram trazidas para dentro da workspace:

- `game-hosting/static-sources/ascendentes`
- `game-hosting/static-sources/duelix-solo`

## Como atualizar um jogo

- `Ascendentes`: substituir os ficheiros dentro de `game-hosting/static-sources/ascendentes`
- `Duelix Solo`: substituir `game-hosting/static-sources/duelix-solo/index.html`

Se atualizares thumbnails, mantem os PNGs em:

`game-hosting/output/previews/<slug>/`
