# Mestre Bitaites — playtest, um ecrã

A **página de testes** (predefinição) cabe num ecrã sem scroll: pergunta + imagem em cima, três papéis em baixo. A ronda **começa sozinha**. Passados 2 segundos, as hipóteses preenchem cada papel. No telemóvel (`#p`) as respostas ocupam o ecrã inteiro.

A TV nunca lista A–D. Miúdo 2 ou 3, adolescente 3 ou 4, adulto 4.

**Mesa pede:** cada lugar escolhe personagem. **Antes das perguntas**, a mesa pergunta o tópico especial (texto livre). Carrega **3 perguntas** desse género a partir do catálogo (aliases + pesquisa no banco). Depois 2 sementes de **5**. O ficheiro `bank.js` tem **131** perguntas em pt-PT; as já vistas saem da rotação. Ainda não há geração ao vivo de temas novos.

Lobby (predefinição `/`): personagens. O especial pede-se no ecrã seguinte.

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
