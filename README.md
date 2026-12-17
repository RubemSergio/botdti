# BotDTI

**Um time de agentes de IA num aplicativo de chat, rodando na sua máquina.**

Cada bot da barra lateral é um agente de verdade (Claude Code, Codex, Grok Build e outros motores) com
personalidade, modelo, memória, skills, um computador (VM local, VM na nuvem via Boat ou o próprio
computador) e aplicativos conectados. Você conversa com eles como contatos, acompanha o trabalho e aprova
o que importa.

## Como funciona

Dois processos. O app não tem transportes próprios: envia comandos tipados por HTTP e consome um único
fluxo de eventos (SSE/WebSocket). O servidor harness é dono de todos os processos de agente e normaliza o
protocolo nativo de cada motor num fluxo canônico de eventos, gravado em NDJSON por conversa.

```mermaid
flowchart LR
    subgraph app ["App — React + Tailwind (5199)"]
        UI[Chat · seletor de modelo · painel do computador]
    end
    subgraph server ["Servidor harness (127.0.0.1:8799)"]
        REG[Registro de motores] --> BUS[Barramento de eventos → SSE]
        BROKER[Corretor de permissões]
    end
    subgraph agents ["Agentes na sua máquina"]
        CL[claude CLI]
        CX[codex CLI]
        GR[Grok Build / motores ACP]
    end
    UI -- "comandos HTTP" --> server
    BUS -- "um fluxo SSE" --> UI
    REG --> CL & CX & GR
    CL & CX & GR -- "pedidos de permissão" --> BROKER
```

| Camada | Onde | O que faz |
|---|---|---|
| Drivers | `server/drivers/` | Um por motor: Claude e Codex pelas CLIs locais, os motores ACP e o Grok Build. Um motor que falha vira "indisponível", nunca derruba os outros. |
| Harness | `server/harness/` | Registro (configs → instâncias vivas) e o barramento de eventos que todo cliente consome. |
| API | `server/index.ts` | Bots, turnos, aprovações, catálogo de modelos, computadores, conectores e configuração, via HTTP + SSE. |
| App | `src/` | A interface de chat: um store servido pelo servidor, um reducer. |
| Desktop | `electron/` | Aplicativo para macOS, Windows e Ubuntu com o harness embutido. |

Dados, chaves e transcrições ficam em `~/.botdti` (ou em `BOTDTI_DATA_DIR`).

## Rodar a partir do código

Requisitos: **Node 24+**, **pnpm 10** e pelo menos um motor: a CLI [`claude`](https://claude.com/claude-code)
ou [`codex`](https://github.com/openai/codex) instalada e com login feito.

```sh
pnpm install

pnpm dev:server    # servidor harness → 127.0.0.1:8799
pnpm dev           # app → http://127.0.0.1:5199
pnpm dev:desktop   # shell Electron; mantenha os dois comandos acima rodando
```

Verificação:

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm check:independence   # nada no código aponta para o projeto original
```

Empacotar o aplicativo:

```sh
pnpm package:win      # Windows: instalador + ZIP → release/
pnpm package:linux    # Linux x64: .deb + .rpm + AppImage
pnpm package:mac      # macOS: DMG + ZIP (precisa de Swift/Xcode)
```

O auto-update lê as releases de `github.com/RubemSergio/botdti` (`electron-builder.yml`).

## Configuração própria do BotDTI

Nada é enviado a terceiros por padrão. Estes recursos só funcionam depois que você configurar os seus:

| Recurso | Configuração |
|---|---|
| Telemetria de uso (PostHog) | `BOTDTI_POSTHOG_TOKEN` (servidor e desktop) e `VITE_BOTDTI_POSTHOG_TOKEN` (build da interface). Sem token, nada é enviado. |
| "Entrar com Boat" (OAuth) | `BOTDTI_BOAT_CLIENT_ID`, de um app OAuth registrado na Boat. Sem ele, cole uma chave de API da Boat. |
| Serviços em nuvem | Contas, nuvem, administração, relay do celular, apps conectados incluídos e páginas publicadas usam subdomínios de `botdti.techsofi.com.br`. O código desses serviços está em `cloudflare/`, `relay/` e `connector/`; eles só funcionam depois de publicados. |
| Manifesto de modelos, anúncios e canal estável | Lidos do branch `main` (e `channels`) de `RubemSergio/botdti`. |
| Biblioteca de times | Lida de `RubemSergio/botdti-teams`. |

Subdomínios esperados: `www`, `docs`, `cloud`, `accounts`, `admin`, `device`, `relay1`, `mcp`, `staging`,
`ws` (workspaces), `companion` e `pages` (páginas publicadas), todos sob `botdti.techsofi.com.br`.

## Licença

[Apache License 2.0](LICENSE). O BotDTI é uma versão modificada do OpenMausBot; a atribuição exigida pela
licença está em [NOTICE](NOTICE) e os detalhes em [LICENSING.md](LICENSING.md).
