# Mestre Bitaites — playtest

Trivia de família. A TV mostra um **código de 6 números**. No telemóvel abres o mesmo URL, instalas (Adicionar ao ecrã inicial), escreves o código, e estás na mesa — como no Kahoot, de qualquer lado.

**Mesa pede:** 1 minuto depois de cada pessoa entrar. Quando a última entra, 1 minuto final e o jogo arranca — ou **Começar já** se ninguém mais vem. Cada um escolhe um especial novo (não do catálogo). A mesa procura 3 perguntas **sobre esse tema**. Depois um mix de sementes, depois o especial de cada um. A TV só mostra o enunciado; a certa aparece ~8 s no fim do relógio, depois o pódio de todos, e no fim quem ganhou.

Para testar os relógios sem esperar: `http://localhost:8765/?joinMs=4000`

## Correr

Sala com código (Node + Postgres em memória local, ou Docker):

```bash
cd docs/party-trivia/playtest
npm install
npm start
```

Homelab no Proxmox:

```bash
cd docs/party-trivia/homelab
docker compose up --build -d
```

- Início: http://localhost:8765/
- TV (cria código): http://localhost:8765/#tv
- Telemóvel (entra com código): http://localhost:8765/#p
- Lab num ecrã: http://localhost:8765/#table

Só ficheiros, sem código de sala (um ecrã / LAN com abas):

```bash
cd docs/party-trivia/playtest/public
python3 -m http.server 8765
```

## O que estás a testar

Se vês claramente as 3 vs 4 hipóteses. Se o arco 2 sementes + 3 especiais se sente uma partida. Se 10 segundos chegam. Se alguém fora de casa entra só com o URL e o código.
