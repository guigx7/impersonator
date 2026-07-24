# Home: palco animado de personagens

## Objetivo

Simplificar a abertura da home e transformar os três personagens em um grupo visual legível, divertido e animado.

## Conteúdo

- Remover o pill “Jogo para a galera”.
- Remover o texto “Pistas, blefe e boas risadas no mesmo celular”.
- Manter o título “Todo mundo sabe. Menos alguém.” como a única mensagem dentro do hero.
- Manter os três personagens atuais: Zuzu, Nino e Pingo.

## Composição

Os personagens formarão um leque:

- Nino fica no centro, maior e ligeiramente elevado.
- Zuzu fica à esquerda, menor e inclinado para dentro.
- Pingo fica à direita, menor e inclinado para dentro.
- Os personagens não podem se sobrepor a ponto de esconder rosto, corpo ou acessórios.
- O grupo deve permanecer centralizado e sem overflow horizontal entre 320 e 560 px.

O posicionamento será aplicado em um wrapper estático. A animação ficará em um wrapper interno separado, evitando que o `transform` da animação sobrescreva a posição de cada personagem.

## Movimento

- Entrada com salto suave e atraso curto entre os personagens.
- Movimento contínuo discreto e individual: flutuação vertical, pequena rotação e diferença de duração.
- Brilhos decorativos continuam animados ao redor do grupo.
- Com `prefers-reduced-motion`, o grupo permanece na composição final sem movimento contínuo.

## Espaçamento

- O palco ganha altura suficiente para mostrar os três corpos e sombras.
- Ao remover pill e subtítulo, o título se aproxima do palco sem deixar um espaço vazio.
- Os botões da home permanecem visíveis logo após o título em telas móveis comuns.

## Validação

- Conferir a home em 320, 390 e 560 px.
- Confirmar três personagens visíveis e separados.
- Confirmar ausência dos dois textos removidos.
- Confirmar ausência de overflow horizontal.
- Executar lint, testes e build de produção.
