<p align="center">
  <img src="./public/logo.png" alt="Impersonator" width="460">
</p>

<p align="center">
  Um jogo presencial de dedução social para 3 a 20 pessoas, executado em um único celular.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16.2-000000?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Status do projeto" src="https://img.shields.io/badge/status-em%20desenvolvimento-7951E8?style=flat-square">
</p>

## Sobre o projeto

O **Impersonator** transforma um único dispositivo em uma experiência presencial de dedução social. A maior parte dos jogadores recebe uma palavra secreta; os Impersonators recebem apenas uma dica e precisam se misturar à conversa sem revelar que desconhecem a resposta.

O projeto foi construído como uma aplicação web mobile-first, sem cadastro, backend ou dependências externas de dados. Configurações, jogadores e a partida em andamento são mantidos no próprio navegador.

## Funcionalidades

- Cadastro de 3 a 20 jogadores.
- 20 personagens visuais com distribuição e troca automática.
- 5 categorias e 250 palavras validadas.
- Seleção de um ou mais Impersonators conforme o tamanho da turma.
- Revelação individual por gesto de arrastar, protegendo o papel de cada jogador.
- Partida cronometrada com duração configurável entre 3 e 30 minutos.
- Alarme de encerramento produzido com Web Audio API.
- Encerramento antecipado da partida.
- Votação presencial com registro de um único jogador.
- Tentativa final opcional para o Impersonator descoberto.
- Revelação opcional de todos os Impersonators no resultado.
- Placar final com pontuação por jogador.
- Recuperação da partida após recarregar a página.
- Migração de sessões salvas por versões anteriores do fluxo.
- Interface responsiva, animações e suporte a redução de movimento.

## Fluxo de uma partida

1. A turma cadastra os jogadores e seus personagens.
2. Uma ou mais categorias são selecionadas.
3. Quantidade de Impersonators, duração e regras opcionais são configuradas.
4. Cada jogador revela seu papel individualmente.
5. O cronômetro inicia e a conversa acontece livremente.
6. Ao final do tempo, um alarme toca por três segundos.
7. A turma vota presencialmente e registra o jogador mais votado.
8. Se habilitada, a tentativa final permite ao Impersonator adivinhar a palavra.
9. O resultado e o placar são apresentados.

## Arquitetura

O projeto usa o **Next.js App Router**. As rotas são pré-renderizadas, enquanto os fluxos interativos são isolados em Client Components.

```mermaid
flowchart TD
    A[Rotas do App Router] --> B[Componentes de configuração]
    A --> C[Sessão da partida]
    B --> D[(localStorage)]
    C --> D
    C --> E[Banco de palavras tipado]
    C --> F[Web Audio API]
    C --> G[Motion]
    E --> H[Seleção e sorteio]
```

### Decisões técnicas

- **Estado local:** a sessão é representada por uma máquina de fases explícitas: revelação, partida, tempo encerrado, votação, tentativa final, resultado e placar.
- **Persistência:** jogadores, avatares, categorias, configurações e sessão são serializados em `localStorage`.
- **Compatibilidade:** sessões antigas são normalizadas ao serem restauradas para evitar quebra após mudanças no fluxo.
- **Domínio tipado:** categorias, palavras, dicas, dificuldade e personagens possuem tipos dedicados em TypeScript.
- **Sorteio:** a seleção de palavras, personagens e Impersonators usa `crypto.getRandomValues` quando disponível, com fallback compatível.
- **Áudio:** o alarme é sintetizado no navegador com oscilador e controle de ganho, sem arquivo de áudio adicional.
- **Animação:** Motion controla transições, gestos, entrada de elementos e feedback visual.
- **Privacidade:** não há autenticação, banco remoto, analytics ou envio dos nomes dos jogadores para um servidor.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| [Next.js](https://nextjs.org/) | App Router, build, otimização e renderização |
| [React](https://react.dev/) | Componentes e gerenciamento de estado |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem estática e contratos do domínio |
| [Motion](https://motion.dev/) | Gestos e animações |
| [Lucide](https://lucide.dev/) | Ícones da interface |
| Web Audio API | Síntese do alarme da partida |
| Web Storage API | Persistência local do jogo |

## Estrutura do projeto

```text
impersonator/
├── app/            # Rotas, layout global e estilos
├── components/     # Interface, configuração e fluxo da partida
├── hooks/          # Integrações reutilizáveis com APIs do navegador
├── lib/            # Regras, personagens, sorteio e banco de palavras
├── public/         # Logo e favicon
├── scripts/        # Testes de domínio e validação editorial
└── docs/           # Especificações de produto e interface
```

## Rotas

| Rota | Responsabilidade |
| --- | --- |
| `/` | Apresentação e acesso à partida |
| `/jogar` | Cadastro e organização dos jogadores |
| `/categorias` | Seleção dos temas |
| `/configurar-partida` | Regras e duração |
| `/partida` | Revelação, cronômetro, votação e resultado |
| `/como-jogar` | Instruções |
| `/configuracoes` | Tela reservada para futuras preferências |

## Como executar

### Requisitos

- Node.js 20.9 ou superior.
- npm 10 ou compatível.

### Instalação

```bash
git clone https://github.com/guigx7/impersonator.git
cd impersonator
npm ci
```

### Desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

### Produção

```bash
npm run build
npm run start
```

O projeto não exige variáveis de ambiente para funcionar.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera o build otimizado de produção |
| `npm run start` | Executa o build de produção |
| `npm run lint` | Analisa o código com ESLint |
| `npm test` | Executa as regras críticas do domínio |
| `npm run validate:words` | Valida IDs, dicas, categorias e duplicidades |
| `npx tsc --noEmit --incremental false` | Verifica os tipos sem gerar arquivos |

## Qualidade e testes

Os scripts do projeto verificam:

- quantidade mínima de categorias e palavras;
- unicidade dos 250 identificadores;
- ausência de palavras duplicadas;
- validade editorial das dicas;
- esgotamento e não repetição do sorteio;
- remoção de categorias descontinuadas;
- quantidade e distribuição dos personagens;
- conformidade de tipos, lint e build de produção.

Para executar a validação completa:

```bash
npm run lint
npx tsc --noEmit --incremental false
npm test
npm run validate:words
npm run build
```

## Deploy

A aplicação pode ser publicada em qualquer ambiente compatível com Next.js 16. Em plataformas com detecção automática de framework, basta usar os comandos padrão do projeto:

```text
Build command: npm run build
Start command: npm run start
```

Como todo o estado funcional fica no navegador, não é necessário provisionar banco de dados ou serviços externos.

## Melhorias futuras

- Testes de interface e fluxo completo.
- Modo instalável com suporte a PWA.
- Pacotes personalizados de palavras.
- Exportação e importação de configurações.
- Opções adicionais de acessibilidade e controle de áudio.

## Contribuições

Sugestões e relatos de problemas podem ser enviados pelas [issues do repositório](https://github.com/guigx7/impersonator/issues). Alterações ou reutilizações do código exigem autorização prévia do autor.

## Autor

Desenvolvido por [Guigx7](https://github.com/guigx7).

## Direitos autorais

Copyright © 2026 Guigx7. Todos os direitos reservados.

Este código é disponibilizado publicamente para demonstração técnica e avaliação de portfólio. Não é permitida sua cópia, modificação, distribuição, sublicença ou utilização comercial sem autorização expressa do autor.
