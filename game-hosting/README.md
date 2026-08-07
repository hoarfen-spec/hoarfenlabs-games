# HoarfenLabs Game Hosting

Gateway central para jogos no homelab.

## Objetivos

- Uma pasta por jogo.
- Uma pasta por versão.
- Um ponto de entrada central por IP e por domínio quando existir DNS.
- Um padrão único para jogos estáticos HTML e jogos com backend.

## Estrutura remota

```text
/opt/games-gateway/
  Caddyfile
  docker-compose.yml
  admin/
  generated/
  .env
  scripts/

/srv/games/
  <slug>/
    current -> releases/<versao>
    releases/
      <versao>/
    meta.json
```

## Tipos de jogo

- `static`: HTML/CSS/JS servido diretamente por Caddy.
- `proxy`: app já a correr noutra porta do host; Caddy faz reverse proxy.
  Nota: dentro do gateway Caddy, os upstreams do host devem usar `host.docker.internal:<porta>`.
  Se a app já foi construída com `basePath` e precisa de receber `/g/<slug>` intacto, usar `"preserve_prefix": true` no `meta.json`.

## Convenção de versão

- A release nova entra em `releases/<versao>/`.
- `current` aponta sempre para a versão live.
- As versões antigas continuam acessíveis:
  - por IP: `/g/<slug>/versions/<versao>/`
  - por domínio: `https://<slug>.<dominio>/<versao>/`

## Fallback sem DNS

Mesmo sem Cloudflare pronto, todos os jogos ficam acessíveis via:

- `http://<ip-do-host>/`
- `http://<ip-do-host>/g/<slug>/`
