# Partida livre com timer e alarme

## Objetivo

Simplificar a revelação dos papéis e substituir as etapas de pistas e discussão por uma única partida livre cronometrada.

## Revelação dos papéis

- O card deslizante usa o mesmo fundo roxo para todos os jogadores, antes e depois de abrir.
- O papel não altera a cor externa do card; somente o conteúdo secreto muda.
- Remover a pill “Turma/Impersonator” e o ícone central.
- Manter título, tema, palavra ou dica, instrução e botão de confirmação.
- Distribuir esses elementos verticalmente com mais espaço.
- Jogadores comuns veem a palavra secreta.
- Impersonators veem apenas a dica.

## Configuração

A configuração da partida terá:

- Quantidade de Impersonators.
- Tempo total da partida em minutos.
- Tentativa final do Impersonator eliminado.
- “Revelar Impersonators no resultado”, ativada por padrão.

Serão removidos:

- Tempo de discussão.
- Ordem aleatória.

Configurações antigas salvas no navegador devem continuar carregando sem erro; os campos removidos serão ignorados.

## Fluxo da partida

Após a última revelação:

1. O timer total começa automaticamente.
2. A tela mostra apenas o tempo restante e um botão para encerrar antecipadamente.
3. Não há ordem, vez individual, pista guiada ou discussão separada.
4. Ao zerar ou encerrar antecipadamente, a partida entra no estado “Tempo encerrado”.
5. Um alarme toca por até 3 segundos.
6. O botão “Ir para votação” aparece imediatamente.
7. Tocar no botão interrompe o alarme e abre a votação.

A votação continua permitindo selecionar apenas o jogador mais votado presencialmente.

## Alarme

- O som será gerado com a Web Audio API, sem arquivo externo.
- O contexto de áudio será preparado após uma interação permitida pelo navegador.
- O alarme alternará tons curtos, audíveis e não agressivos, durante no máximo 3 segundos.
- O som será interrompido ao avançar para a votação, desmontar a tela ou reiniciar a partida.
- Se áudio não estiver disponível, o estado visual “Tempo encerrado” e o botão continuam funcionando.

## Resultado

- Com “Revelar Impersonators no resultado” ativado, a tela mostra nome e personagem de todos os Impersonators da partida.
- Com a opção desativada, a tela informa apenas se o jogador escolhido era ou não Impersonator.
- A tentativa final e a pontuação continuam seguindo as regras atuais.

## Estado e compatibilidade

As fases passam a ser:

- `reveal`
- `playing`
- `timeUp`
- `voting`
- `impostorGuess`
- `result`
- `scoreboard`

Sessões antigas nas fases de pistas ou discussão serão migradas para `playing`, preservando o tempo total restante.

## Validação

- Confirmar que o card fechado é visualmente idêntico para todos os papéis.
- Confirmar que pill e ícone foram removidos do conteúdo.
- Confirmar que a última revelação abre diretamente o timer.
- Confirmar encerramento natural e antecipado.
- Confirmar alarme de no máximo 3 segundos e interrupção ao votar.
- Confirmar votação de escolha única.
- Confirmar os dois comportamentos da opção de revelar Impersonators.
- Executar testes, lint e build de produção.
