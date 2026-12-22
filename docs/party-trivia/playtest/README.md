# Playtest — Mesa pede, um ecrã

A **página de testes** (predefinição) cabe num ecrã sem scroll: pergunta + imagem em cima, três papéis em baixo. A ronda **começa sozinha**. Passados 2 segundos, as hipóteses preenchem cada papel. No telemóvel (`#p`) as respostas ocupam o ecrã inteiro.

A TV nunca lista A–D. Miúdo 2 ou 3, adolescente 3 ou 4, adulto 4.

**Mesa pede:** 2 temas semente (**5 perguntas** cada, seguidas) que **mudam** (bandeiras, Américas, Europa, Portugal, animais, comida) + 3 especiais de **3 perguntas** (informática, tabuleiro, anime). O ficheiro `bank.js` tem **128** perguntas em pt-PT; as já vistas saem da rotação. O motor de pesquisa ainda não corre.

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
