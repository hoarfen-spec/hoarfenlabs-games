# Addendum: Missao Semanal OCR do Afonso

## Objetivo da feature

Adicionar uma missao semanal especial para o Afonso em que uma historia escrita em papel, fotografada e convertida via OCR, entra no mundo do jogo como uma quest unica. A feature deve transformar um exercicio criativo offline num evento aguardado dentro do portal, sem mudar o loop principal assincrono do projeto.

## Valor familiar e educativo

Esta missao cria uma ponte clara entre brincadeira, escrita e jogo. Para a familia, reforca a ideia de que o mundo partilhado responde a contribuicoes reais dos jogadores. Para o Afonso, acrescenta motivacao para escrever, praticar leitura, organizar ideias e ver o proprio texto reconhecido como parte importante da aventura.

## Loop semanal

Uma vez por semana, o Afonso recebe um pequeno desafio com tema e elementos obrigatorios. Ele escreve a historia em papel, a familia tira uma foto, o sistema extrai o texto e Bruno valida rapidamente o resultado no painel de GM. Depois da aprovacao, a historia passa a existir no mundo como uma quest especial ligada ao personagem do Afonso, com recompensa narrativa e eventual impacto leve no estado global.

## Fluxo OCR: da foto ao texto extraido

1. A familia tira uma foto legivel da folha.
2. A imagem entra numa fila simples de processamento.
3. Um passo de OCR extrai o texto bruto.
4. O painel de GM mostra foto e texto lado a lado para revisao rapida.
5. Bruno corrige erros evidentes e aprova a versao final.
6. O texto aprovado fica guardado como origem da quest semanal.

No MVP, a validacao humana e obrigatoria para evitar quests quebradas por erros de leitura.

## Atribuicao de personagens e temas obrigatorios

No inicio de cada semana, o sistema gera ou seleciona um conjunto pequeno de requisitos obrigatorios para a historia, por exemplo:

- 1 personagem obrigatorio
- 1 tema ou situacao obrigatoria
- opcionalmente 1 objeto ou local

Estes requisitos devem vir da biblioteca narrativa existente para manter coerencia com o mundo. No MVP, a atribuicao pode seguir regras simples de rotacao e variedade para evitar repeticao excessiva, com edicao manual pelo GM quando necessario.

## Como a historia vira uma quest especial no mundo

Depois de aprovado, o texto nao entra apenas como diario ou lore passivo. O sistema gera uma "Quest Especial do Afonso" com:

- titulo curto
- resumo fiel da historia
- personagens e temas detectados ou escolhidos
- ligacao ao personagem atual do Afonso
- 1 resultado narrativo ou recompensa especial

A quest deve parecer um acontecimento raro: algo encontrado, vivido, lembrado ou ativado pelo heroi do Afonso. O texto original e a base criativa; a versao de jogo pode ser levemente adaptada para caber no tom e nas regras do mundo.

## Impacto minimo na arquitetura atual

Esta feature pode ser adicionada como extensao leve do desenho existente:

- novo tipo de entrada de conteudo semanal para o Afonso
- armazenamento da foto original e do texto OCR aprovado
- passo extra no painel de GM para revisar OCR
- novo tipo de quest ou flag de "special weekly quest"

Nao exige mudar o loop principal de missoes, nem criar um sistema paralelo completo. Reaproveita o portal do jogador, o painel de GM, a biblioteca de conteudo e a logica atual de publicacao de quests.

## Escopo MVP vs melhorias futuras

### MVP

- uma submissao OCR por semana
- foto manual enviada pela familia
- OCR simples com revisao obrigatoria no GM panel
- atribuicao basica de tema/personagem obrigatorio
- geracao de uma quest especial so para o Afonso

### Melhorias futuras

- verificacao automatica de legibilidade da foto
- sugestoes automaticas de correcao e estruturacao do texto
- deteccao automatica dos elementos obrigatorios usados
- recompensas mais ricas e efeitos cruzados para outros jogadores
- historico ilustrado das historias semanais do Afonso
