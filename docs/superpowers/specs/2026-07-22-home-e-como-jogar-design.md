# Impersonator — Home e Como Jogar

## Objetivo

Entregar a primeira etapa navegável do Impersonator: uma tela inicial mobile-first e uma tela “Como jogar”, com identidade visual própria e base técnica pronta para as próximas etapas do jogo presencial.

## Escopo

Incluído:

- Aplicação Next.js com App Router, TypeScript strict e execução frontend.
- Rota `/` com logo SVG próprio, frase “Todo mundo sabe. Menos alguém.”, botão “Começar partida”, botão “Como jogar”, acesso a configurações e indicação de uso de um celular.
- Rota `/como-jogar` com nove etapas do jogo e regras essenciais.
- Navegação por links reais, botão de retorno e estados de foco visíveis.
- Layout responsivo para 320–430 px, tablets e desktop centralizado em largura máxima aproximada de 560 px.
- Identidade escura, moderna, misteriosa e divertida, com violeta/laranja como acentos.
- Suporte a `100dvh`, safe areas, `prefers-reduced-motion`, áreas de toque mínimas de 44 px e ausência de overflow horizontal.

Fora do escopo desta etapa:

- Cadastro de jogadores.
- Categorias e banco de palavras.
- Configuração persistente da partida.
- Revelação de papéis, cronômetro, votação, resultado e pontuação.
- Backend, banco de dados, autenticação, APIs externas ou serviços online.

## Direção visual

A tela inicial seguirá a composição “Menu acolhedor”: ações principais visíveis para facilitar o primeiro contato. O fundo será grafite/azul muito escuro, com superfícies elevadas discretas, tipografia grande e bordas arredondadas. Vermelho será reservado para estados de erro, eliminação ou impostor em etapas futuras. Ícones e labels acompanharão estados para que a cor não seja o único indicador.

O logo usará um SVG original baseado em máscara/silhueta, sem copiar marcas ou assets externos.

## Arquitetura

- `app/layout.tsx`: metadados globais e estrutura base.
- `app/page.tsx`: composição da home.
- `app/como-jogar/page.tsx`: conteúdo instrucional.
- Componentes pequenos e reutilizáveis para logo, botões, cards de etapa e navegação.
- CSS global próprio, organizado por tokens de cor, tipografia, layout, estados de interação e media queries.

O botão “Começar partida” será visualmente funcional, mas apontará para a próxima etapa ainda não implementada de forma controlada, sem inventar um fluxo incompleto. Configurações permanecerá como acesso visual reservado, sem persistência nesta etapa.

## Conteúdo de “Como jogar”

As etapas exibidas serão:

1. Cadastre os jogadores.
2. Escolha as categorias.
3. Configure a partida.
4. Passe o celular para cada participante.
5. Veja seu papel em segredo.
6. Dê uma pista verbal.
7. Discuta com o grupo.
8. Vote no suspeito.
9. Revele o resultado.

As regras essenciais informarão que jogadores comuns não devem falar a palavra, nem parte dela, primeira letra ou tradução direta; também não devem repetir exatamente a pista de outro jogador. O impostor deve improvisar usando sua dica e as pistas do grupo.

## Acessibilidade e comportamento

- Links e botões terão foco visível e labels claros.
- Elementos interativos terão pelo menos 44 × 44 px.
- A navegação será possível sem hover.
- Animações serão discretas e desativadas/reduzidas sob `prefers-reduced-motion`.
- O conteúdo não dependerá exclusivamente de cor.
- O layout será testado sem scroll horizontal em mobile.

## Validação

- `npm run lint`.
- `npm run build` com TypeScript strict.
- Teste visual em 320–430 px e desktop.
- Fluxo home → “Como jogar” → voltar.
- Verificação de overflow horizontal, foco visível e áreas de toque.

## Critério de aceite

Uma pessoa consegue abrir a aplicação em um celular, identificar a proposta do jogo, acessar e ler as instruções e retornar à home sem erro de navegação ou layout. A base deve compilar e passar lint sem backend ou serviço externo.
