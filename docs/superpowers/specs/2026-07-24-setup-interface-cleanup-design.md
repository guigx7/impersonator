# Limpeza da interface de preparação

## Objetivo

Simplificar as telas de instruções e preparação, removendo controles duplicados e elementos decorativos desnecessários, além de corrigir a exibição dos personagens na lista de jogadores.

## Alterações

### Como jogar

- Remover totalmente o card “Combinados da turma”.
- Remover o markup e os estilos exclusivos que deixarem de ser usados.

### Sua turma

- Exibir o personagem completo de cada jogador dentro do espaço já reservado no card.
- Manter a bolinha amarela para trocar o personagem sobreposta no canto inferior direito do avatar.
- Corrigir a especificidade do seletor CSS que atualmente reduz o avatar ao tamanho da bolinha.

### Escolha dos temas

- Remover a estrelinha e o quadrado amarelo do cabeçalho.
- Remover o espaço lateral reservado para esse elemento, mantendo título e descrição alinhados.

### Navegação dos passos

- Remover o botão superior de voltar das páginas dos passos 1, 2 e 3.
- Manter o logo centralizado no cabeçalho.
- Preservar os botões inferiores de voltar, que continuam responsáveis pela navegação regressiva.
- O botão superior da página “Como jogar” não faz parte desta alteração.

## Validação

- Confirmar que os personagens aparecem completos na lista e que a troca continua funcionando.
- Confirmar que os três passos não exibem a seta superior.
- Confirmar que os botões inferiores continuam presentes e apontam para as rotas corretas.
- Executar lint, verificação de tipos, testes e build de produção.
