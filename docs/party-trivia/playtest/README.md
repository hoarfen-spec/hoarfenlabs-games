# Mestre Bitaites — playtest, um ecrã

A **página de testes** (predefinição) cabe num ecrã sem scroll: pergunta + imagem em cima, três papéis em baixo. A ronda **começa sozinha**. Passados 2 segundos, as hipóteses preenchem cada papel. No telemóvel (`#p`) as respostas ocupam o ecrã inteiro.

A TV nunca lista A–D. Miúdo 2 ou 3, adolescente 3 ou 4, adulto 4.

**Mesa pede:** a mesa abre à espera de pessoas. **2 minutos** depois de cada uma entrar, para a seguinte. Quando a última entra (botão *Somos todos*, ou os 2 min passam sem ninguém novo), correm **2 minutos finais** e o jogo arranca. Nesse tempo cada um diz o tópico especial — **qualquer tema** (ex.: Natal). O texto fica o **especial dessa pessoa**. A mesa carrega **3 perguntas com respostas** desse género (catálogo, ou um bloco improvisado se ainda não houver pack). Depois 2 sementes de **5**, depois o especial de cada um. O ficheiro `bank.js` tem **170** perguntas em pt-PT, incluindo um pack de Natal pesquisado (Consoada, bolo-rei, Missa do Galo, Janeiras).

Para testar os relógios sem esperar 4 minutos: `http://localhost:8765/?joinMs=4000`

## Correr

Só ficheiros:

```bash
cd docs/party-trivia/playtest
python3 -m http.server 8765
```

Homelab (Node + Postgres + WebSocket), no Proxmox:

```bash
cd docs/party-trivia/homelab
docker compose up --build -d
```

- Lobby: http://localhost:8765/
- Ecrã da sala: http://localhost:8765/#tv
- Telemóvel: http://\<IP\>:8765/#p
- Lab num ecrã: http://localhost:8765/#table

## O que estás a testar

Se vês claramente as 3 vs 4 hipóteses. Se o arco 2 sementes + 3 especiais se sente uma partida. Se 10 segundos chegam. Ainda **não** estás a testar geração ao vivo de temas novos.
