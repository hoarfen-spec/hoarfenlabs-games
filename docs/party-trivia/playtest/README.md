# Playtest — Mesa pede, um ecrã

A **página de testes** (predefinição) mostra a pergunta e, lado a lado, as hipóteses do miúdo (3), do adolescente (4) e do adulto (4). Um portátil chega. Não precisas de telemóveis para ver a máscara.

A pergunta no jogo a sério continua **só no ecrã da sala**; o telemóvel são letras. Essa vista existe no botão «Sou jogador».

**Mesa pede:** 2 sementes (bandeiras, cidades das Américas) + informática + jogos de tabuleiro + anime. As perguntas especiais já estão escritas — o motor de pesquisa ainda não corre.

**Noite Japão:** o playtest anterior, quatro rondas do mesmo tema.

## Correr

```bash
cd docs/party-trivia/playtest
python3 -m http.server 8765
```

- Página de testes (um ecrã): http://localhost:8765/index.html
- Ecrã da sala: http://localhost:8765/index.html#tv
- Telemóvel: http://\<IP\>:8765/index.html#p

## O que estás a testar

Se vês claramente as 3 vs 4 hipóteses. Se o arco 2 sementes + 3 especiais se sente uma partida. Se 10 segundos chegam. Ainda **não** estás a testar geração ao vivo de temas novos.
