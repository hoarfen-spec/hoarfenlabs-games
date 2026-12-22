# Playtest — Mesa pede, um ecrã

A **página de testes** (predefinição) mostra a TV **sem respostas** (pergunta + imagem do tema). Passados 2 segundos, as hipóteses aparecem nos três papéis: miúdo 2 ou 3, adolescente 3 ou 4, adulto 4. Um portátil chega.

No jogo a sério o telemóvel recebe as hipóteses depois dos 2s; a TV nunca lista A–D.

**Mesa pede:** 2 sementes que **mudam** (bandeiras / cidades / animais / comida) + informática + tabuleiro + anime. Perguntas já vistas saem da rotação. As especiais deste ficheiro já estão escritas — o motor de pesquisa ainda não corre.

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
