# Impersonator — Redesign Turma Travessa

## Objetivo

Refazer integralmente a apresentação do Impersonator para parecer um jogo mobile divertido, colorido e expressivo, mantendo as regras e a persistência atuais.

## Identidade visual

- Fundo creme claro e superfícies brancas.
- Contornos roxo-escuro espessos e sombras sólidas com aparência de adesivo.
- Roxo para ações principais, framboesa para impostor e alertas, amarelo e menta como apoio.
- Tipografia grande, arredondada e de alto contraste.
- Ícones SVG/Lucide no lugar de emojis usados como controles.
- Botões amplos, arredondados e com resposta tátil visual.

## Personagens

- Biblioteca de personagens SVG originais com cores, olhos e acessórios diferentes.
- Um personagem único é sorteado automaticamente para cada jogador.
- O personagem sorteado aparece no formulário antes de o nome ser adicionado.
- O cadastro oferece uma ação para trocar o personagem.
- O personagem acompanha o jogador no cadastro, revelação, ordem de pistas, votação, resultado e placar.
- Listas antigas de nomes são migradas automaticamente para a estrutura `{ nome, personagem }`.

## Revelação privada

- A etapa intermediária de passagem do celular permanece removida.
- A tela começa com toda informação privada escondida.
- Uma folha parte da base da tela com a instrução “Arraste para cima”.
- O gesto revela progressivamente o papel e a palavra ou dica.
- Soltar antes do limite fecha novamente a folha; ultrapassar o limite encaixa a folha aberta.
- Tocar na aba oferece uma alternativa acessível ao gesto.
- “Entendi” fecha a folha antes de avançar ao próximo jogador.

## Animações

- Entrada curta dos personagens com pequeno salto.
- Cards em sequência, seleção com pop e botões com compressão ao toque.
- Pulso do cronômetro nos segundos finais.
- Confete geométrico discreto no resultado.
- Todas as animações respeitam `prefers-reduced-motion`.

## Arquitetura

- Tokens visuais globais para cores, contornos, sombras, tipografia e espaçamento.
- Componentes reutilizáveis para botões, cards, cabeçalhos, avatares e indicadores.
- Biblioteca SVG de personagens independente da lógica da partida.
- Componente isolado de revelação por arraste usando Motion.
- Divisão gradual da sessão de jogo em telas menores sem alterar regras, palavra sorteada ou impostores persistidos.

## Compatibilidade e erros

- Estado antigo de jogadores e partidas é migrado sem perda de nomes ou progresso.
- Erros aparecem em cards claros, textuais e de alto contraste.
- A cor nunca é o único indicador de estado.
- O fluxo continua mobile-first, sem overflow horizontal, com áreas de toque de pelo menos 44 px.

## Regras atualizadas

- A categoria Apimentado é removida; o catálogo passa a ter cinco categorias e 250 palavras.
- A quantidade de rodadas é substituída por um tempo total de jogo configurável em minutos.
- O relógio total começa após a última revelação e permanece ativo durante pistas e discussão.
- Quando o relógio total termina, a partida avança automaticamente para votação.
- O tempo de discussão continua sendo configurado separadamente.
- A votação não registra contagem: o grupo decide presencialmente, seleciona exatamente um suspeito no aplicativo e confirma.
- O suspeito selecionado fica visualmente destacado antes da confirmação.
- Após resultado e placar, a partida termina sem iniciar outra rodada.

## Validação

- Testes de regras e validador do banco de palavras.
- ESLint e build de produção.
- Verificação do fluxo cadastro → categorias → configurações → revelação por arraste → pistas → votação → resultado.
- Inspeção em 320, 375, 390, 430, 768 e 1440 px.

## Critério de aceite

Todo o aplicativo usa a nova identidade Turma Travessa; cada jogador possui personagem persistente; a palavra ou dica só aparece após arraste para cima ou toque acessível; e a partida completa continua jogável após recarregar a página.
