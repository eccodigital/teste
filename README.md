# 🎬 Cinema Director — Storyboard Generator

Aplicação que transforma uma ideia ou história em um **storyboard cinematográfico completo** (até 10 cenas), com prompts prontos para geração de imagem/vídeo por IA (Midjourney, Flux, Stable Diffusion, Kling, Seedance, Veo, Runway).

A IA atua como diretora de cinema e diretora de fotografia: pensa narrativa, enquadramento, movimento de câmera, lente, profundidade de campo, luz, composição, color grade e atmosfera para cada cena — e identifica o **Hero Shot** da sequência.

## Arquitetura

```
├── server/   Node + Express — proxy seguro para a API da Anthropic (a chave nunca vai ao navegador)
└── client/   React + Vite — componente StoryboardDirector (formulário, cards de cena, exportação)
```

- **Modelo:** `claude-sonnet-4-6` por padrão (configurável via `ANTHROPIC_MODEL`).
  O modelo citado no documento original (`claude-sonnet-4-20250514`) está deprecated e se aposenta em 15/06/2026 — `claude-sonnet-4-6` é o substituto direto.
- **JSON garantido:** o servidor usa *structured outputs* (`output_config.format` com JSON Schema), então a resposta da IA é sempre JSON válido no formato exato do storyboard — sem parsing frágil de markdown.

## Como rodar

```bash
# 1. Instalar dependências (workspaces: server + client)
npm install

# 2. Configurar a chave da API
cp .env.example .env
# edite .env e coloque sua ANTHROPIC_API_KEY

# 3. Desenvolvimento (server em :3001 + client em :5173 com proxy /api)
npm run dev

# Produção
npm run build   # gera client/dist
npm start       # server serve a API e o frontend em :3001
```

## Funcionalidades

**Formulário (`StoryboardDirector`):**

| Campo | Tipo | Obrigatório |
|---|---|---|
| História/conceito | Textarea (mín. 10 caracteres) | ✅ |
| Número de cenas | Slider 1–10 (padrão 5) | ✅ |
| Gênero/Tom | Select | ❌ |
| Referência de estilo | Texto livre | ❌ |
| Plataforma de destino | Select | ❌ |

**Saída:** header do storyboard (título, logline, tom, paleta, hero shot) + um card por cena com nota do diretor (em pt-BR), specs técnicas completas e o image prompt em inglês.

**Ações por cena:** 📋 copiar prompt · 🔁 regenerar (novo shot type/ângulo, mesmo momento narrativo) · ⬆️⬇️ reordenar · ✏️ editar prompt · 🗑️ excluir.

**Exportação:** JSON completo (reimportável pelo botão "Importar"), texto formatado com prompts numerados, e cópia de todos os prompts para a área de transferência.

## API do servidor

| Endpoint | Corpo | Retorno |
|---|---|---|
| `POST /api/storyboard` | `{ userStoryInput, userSceneCount, userGenre?, userStyleReference?, userTargetPlatform? }` | Objeto storyboard completo |
| `POST /api/storyboard/scene` | `{ storyboard, scene }` | Cena reescrita (shot/ângulo diferentes) |

Erros retornam `{ "error": "mensagem amigável em pt-BR" }` com status 400/429/500/502.
