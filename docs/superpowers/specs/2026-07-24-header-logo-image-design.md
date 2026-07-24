# Logo em imagem nos cabeçalhos

## Objetivo

Substituir globalmente o símbolo SVG e o texto atuais do cabeçalho pela identidade visual disponível em `public/logo.png`.

## Implementação

- Manter o componente compartilhado `Logo` como ponto único de uso.
- Renderizar `public/logo.png` com `next/image`, preservando sua proporção original.
- Exibir a imagem com aproximadamente 160 × 40 pixels nos cabeçalhos.
- Manter o nome acessível “Impersonator”.
- Aplicar a mudança a todos os locais que já usam o componente `Logo`: home, “Como jogar”, passos de preparação, configurações e telas auxiliares.
- Remover os estilos exclusivos do SVG e do texto antigos que deixarem de ser utilizados.

## Validação

- Confirmar que o logo mantém a proporção e não desloca os controles dos cabeçalhos.
- Confirmar que todas as rotas continuam usando o componente compartilhado.
- Executar lint, verificação de tipos e build de produção.
