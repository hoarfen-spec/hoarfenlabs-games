# Mestre Bitaites — playtest

Trivia de família. A TV mostra um **código de 6 números**. No telemóvel abres o mesmo URL, instalas (Adicionar ao ecrã inicial), escreves o código, e estás na mesa — como no Kahoot, de qualquer lado.

**Mesa pede:** 2 minutos depois de cada pessoa entrar. Quando a última entra, 2 minutos finais e o jogo arranca. Cada um escolhe um especial novo (não do catálogo). A mesa procura 3 perguntas com respostas. Depois 2 sementes de 5, depois o especial de cada um. `bank.js` tem 170 perguntas em pt-PT.

Para testar os relógios sem esperar 4 minutos: `http://localhost:8765/?joinMs=4000`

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
