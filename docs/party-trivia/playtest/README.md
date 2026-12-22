# Playtest — pergunta no ecrã, botões no telemóvel

A pergunta está **só no ecrã da sala**. O telemóvel tem letras coloridas, sem texto da pergunta. 10 segundos. Quem tranca primeiro leva mais pontos. O perfil miúdo é mais generoso na mesma curva, sem relógio extra.

Quatro rondas, todas sobre o **Japão**: duas de criança, uma de família, uma de adulto. Toda a mesa joga a mesma frase. O miúdo vê 3 botões. O adulto que esmaga uma ronda de criança não farma o bónus de velocidade (fica a metade).

## Correr

```bash
cd docs/party-trivia/playtest
python3 -m http.server 8765
```

- Ecrã da sala: http://localhost:8765/index.html#tv
- Telemóvel: http://\<IP\>:8765/index.html#p
- Um portátil a mostrar os dois: escolha «Mesa neste ecrã»

## O que estás a testar

Se 10 segundos chegam. Se o miúdo com 3 botões consegue competir nas rondas fáceis **e** nas difíceis. Se uma noite sobre o Japão com perguntas de criança *e* de adulto se sente uma só mesa, não dois exames.
