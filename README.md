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

- Palco 3D persistente em Three.js: os bonecos da turma andam de uma tela para outra.
- 20 personagens, cada um com cor, acessório e expressão próprios.
- Turma de 3 a 20 jogadores, com ordem ajustável por arraste ou teclado.
- 5 temas e 250 palavras validadas.
- Carta secreta que só mostra o conteúdo enquanto o jogador segura.
- Conversa cronometrada de 3 a 30 minutos, com pausa, minuto extra, provocações e alarme.
- Votação em voz alta ou secreta, com desempate.
- Última chance opcional para o Impersonator adivinhar a palavra.
- Várias rodadas com placar acumulado, sem repetir palavras.
- Sons e vibração sintetizados no aparelho, com controle nas preferências.
- Partida recuperada ao recarregar, inclusive as salvas por versões antigas.
- Suporte a teclado, leitor de tela e redução de movimento; sem WebGL, o jogo segue em HTML.

## Fluxo de uma partida

1. A turma entra na ordem em que o celular vai passar.
2. Temas, quantidade de Impersonators, tempo e tipo de votação são definidos.
3. Cada jogador segura a carta para ver a palavra ou a dica e passa o celular.
4. A conversa corre até o tempo acabar ou alguém pedir a votação.
5. A turma acusa alguém, em voz alta ou por voto secreto.
6. Se pegarem o Impersonator, ele ainda pode adivinhar a palavra.
7. O placar soma os pontos e a próxima rodada começa com a mesma turma.

### Pontuação

| Situação | Pontos |
| --- | --- |
| A turma pega um Impersonator | 1 para cada jogador comum |
| O Impersonator escapa ou adivinha a palavra | 2 para cada Impersonator |
| Voto secreto certeiro de um jogador comum | 1 extra, mesmo se a turma perder |

## Arquitetura

```mermaid
flowchart TD
    A[Telas do App Router] -->|descrevem a cena| B[store/stage]
    B --> C[Palco 3D único no layout]
    A -->|ações| D[store/table]
    D --> E[lib/game: motor puro]
    D --> F[(localStorage)]
```

- **Um palco só:** o canvas vive no layout. Cada tela publica uma cena (bonecos, enquadramento, cor) e a câmera se ajusta ao espaço que a tela reservou.
- **Motor puro:** `lib/game.ts` recebe uma sessão e devolve outra, sem React nem relógio próprio, e é coberto por testes.
- **Relógio por horário final:** o tempo não atrasa com a tela apagada ou a aba em segundo plano.
- **Sem downloads em jogo:** modelos, luzes, texturas e sons são gerados em código; fontes e retratos ficam no projeto.
- **Privacidade:** não há autenticação, banco remoto, analytics ou envio dos nomes dos jogadores para um servidor.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| [Next.js](https://nextjs.org/) | App Router, build, otimização e renderização |
| [React](https://react.dev/) | Componentes e gerenciamento de estado |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem estática e contratos do domínio |
| [Three.js](https://threejs.org/) e [React Three Fiber](https://r3f.docs.pmnd.rs/) | Palco 3D |
| [Zustand](https://zustand.docs.pmnd.rs/) | Estado da mesa e da cena |
| [Motion](https://motion.dev/) | Transições e gestos da interface |
| [Lucide](https://lucide.dev/) | Ícones da interface |
| Web Audio API | Síntese do alarme da partida |
| Web Storage API | Persistência local do jogo |

## Estrutura do projeto

```text
impersonator/
├── app/            # Rotas, layout global e estilos
├── components/     # Interface, configuração e fluxo da partida
├── lib/            # Motor da partida, formações, sons e banco de palavras
├── public/         # Logo, favicon e retratos dos personagens
├── store/          # Estado da mesa e da cena 3D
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
| `/configuracoes` | Sons, vibração, movimento e dados salvos |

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
- relógio, votação, desempate, pontuação, rodadas e restauração da partida;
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

## Contribuições

Sugestões e relatos de problemas podem ser enviados pelas [issues do repositório](https://github.com/guigx7/impersonator/issues). Alterações ou reutilizações do código exigem autorização prévia do autor.

## Autor

Desenvolvido por [Guigx7](https://github.com/guigx7).

## Direitos autorais

Copyright © 2026 Guigx7. Todos os direitos reservados.

Este código é disponibilizado publicamente para demonstração técnica e avaliação de portfólio. Não é permitida sua cópia, modificação, distribuição, sublicença ou utilização comercial sem autorização expressa do autor.
