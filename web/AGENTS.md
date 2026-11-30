# AGENTS.md - praia-certa-web

## Source of truth

Este arquivo é a fonte principal de regras operacionais para agentes no frontend.
Siga as convenções aqui descritas sem precisar que sejam repetidas no prompt. Instruções mais específicas em subdiretórios têm precedência quando aplicável.

---

## Contexto do produto

O **Praia Certa** é uma plataforma web, mobile-first e sem necessidade de login, que ajuda moradores e turistas a escolherem a praia ideal em Florianópolis. A partir de previsões de chuva, vento, rajadas, ondas e outras condições do mar, o sistema avalia cada praia conforme o período e o objetivo do usuário — **relaxar, tomar banho ou surfar**. É possível consultar uma praia específica ou receber um ranking de recomendações, com justificativas claras e alternativas quando o destino desejado não estiver favorável.

Implicações para o frontend:

- O acesso ao conteúdo principal não pode exigir cadastro, login ou dados pessoais.
- A API é responsável pelo cálculo dos scores e do ranking. O frontend apresenta os resultados; não duplique a regra de recomendação no cliente.
- Toda recomendação deve preservar as justificativas e alternativas retornadas pela API, sem inventar explicações ou condições.
- Exiba unidades, período e horário de atualização dos dados quando fornecidos. Previsão não é garantia de segurança; não use linguagem que prometa condições seguras.
- A interface e os textos são em português do Brasil. Datas e horários locais usam `America/Sao_Paulo`; medidas usam o sistema métrico.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# 1. Stack tecnológica

- **Next.js 16 + App Router** com Cache Components e Partial Prefetching.
- **React 19 + TypeScript estrito**.
- **Tailwind CSS 4** para estilos; os tokens visuais ficam em `src/app/globals.css`.
- **shadcn/ui + Base UI + Lucide** para componentes acessíveis e ícones. A configuração está em `components.json`.
- **Cult UI** configurada como registro `@cult-ui` em `components.json`, não como dependência npm única. Instale componentes sob demanda com `npx shadcn@latest add @cult-ui/<componente>`; não adicione componentes sem necessidade concreta.
- **ESLint** com as regras `core-web-vitals` e TypeScript do Next.
- Data fetching com `fetch` nativo em Server Components. Não adicionar cliente HTTP, gerenciador global de estado ou biblioteca de formulários sem uma necessidade concreta.
- Quando testes forem introduzidos, usar **Vitest + Testing Library** para unidade/integração e **Playwright** para fluxos de navegador, sem substituir validações manuais de acessibilidade.

# 2. Estrutura de pastas (mapa oficial)

```
src/
├── app/                              # rotas, layouts e estados loading/error do App Router
│   ├── globals.css                   # tokens Tailwind/shadcn e estilos globais
│   ├── layout.tsx                    # layout raiz, fontes e metadata global
│   └── page.tsx                      # composição da página inicial
├── components/
│   ├── ui/                           # componentes gerados/adaptados do shadcn
│   ├── layout/                       # header, footer e navegação compartilhados
│   └── shared/                       # componentes genéricos sem regra de negócio
├── config/                           # constantes públicas e configuração da aplicação
├── features/
│   ├── beaches/
│   │   ├── components/               # busca, card e detalhes de praias
│   │   ├── hooks/                    # interação específica de praias
│   │   ├── services/                 # acesso à API de praias
│   │   └── types/                    # contratos de praias
│   ├── conditions/
│   │   ├── components/               # indicadores de chuva, vento e mar
│   │   └── types/                    # condições, períodos e unidades
│   └── recommendations/
│       ├── components/               # filtros, ranking e justificativas
│       ├── hooks/                    # interação específica de recomendações
│       ├── services/                 # acesso à API de recomendações
│       └── types/                    # objetivos, scores e alternativas
├── hooks/                            # hooks realmente compartilhados entre features
├── lib/                              # utilitários genéricos e infraestrutura de API
└── types/                            # tipos globais; evitar esta pasta para tipos de uma feature
public/
└── images/beaches/                   # imagens otimizáveis das praias
```

Use o alias `@/*` para imports a partir de `src`. Pastas de rotas e arquivos usam `kebab-case`; componentes usam `PascalCase`; hooks começam com `use`.

# 3. Arquitetura e limites

1. `src/app` compõe rotas e estados de carregamento/erro. Regras e componentes reutilizáveis ficam em `features` ou `components`.
2. Componentes de uma feature podem usar `components/ui`, `components/shared`, `lib` e `config`.
3. Evite dependências entre features. Se um tipo ou componente for realmente compartilhado, promova-o para `types`, `components/shared` ou `lib`.
4. `components/ui` contém primitives visuais, sem chamadas à API ou regras do Praia Certa.
5. Services concentram URLs, parsing do envelope da API e tratamento de erros de transporte. Componentes não montam URLs manualmente.
6. Não exponha segredos ao navegador. Variáveis `NEXT_PUBLIC_*` são públicas; credenciais e a URL interna da API ficam apenas no servidor.
7. Não criar autenticação, conta de usuário ou paywall para os fluxos principais.

# 4. Server Components e interatividade

- **Server Component é o padrão.** Não adicione `"use client"` em páginas ou layouts inteiros para resolver um problema local de interatividade.
- Use Client Components apenas em folhas que precisam de estado, eventos, effects ou APIs do navegador. Mantenha suas props serializáveis e sua árvore pequena.
- Faça fetching no servidor sempre que possível. Dados compartilháveis podem usar `"use cache"` com um `cacheLife` explícito e adequado à validade da previsão.
- Dados que precisam ser atualizados a cada requisição ficam fora de `"use cache"` e devem ser envolvidos por `Suspense` quando exigidos pelo modelo de Cache Components.
- Preferências e filtros que precisam ser compartilháveis devem ser representados na URL. Não introduzir Redux/Zustand/Jotai por padrão.
- Mapas, gráficos pesados e componentes abaixo da dobra devem entrar sob demanda com dynamic import quando houver ganho real.

# 5. UI mobile-first e acessibilidade

- Projetar primeiro para telas a partir de **360 px**, com navegação utilizável em conexões móveis e uma mão.
- Conteúdo principal antes de elementos decorativos; alvos de toque com pelo menos **44 × 44 px**.
- HTML semântico, hierarquia de headings, labels associados, foco visível, navegação por teclado e textos alternativos úteis.
- Não comunicar favorabilidade apenas por cor: combinar texto/ícone e informar o motivo da avaliação.
- Respeitar `prefers-reduced-motion`; evitar animações que bloqueiem leitura ou interação.
- Toda busca ou consulta deve prever estados de loading, vazio, erro e dados indisponíveis/desatualizados.
- Para condições do mar, diferenciar claramente chuva, vento, rajada, altura/período de onda e demais métricas; não reduzir tudo a um único semáforo sem explicação.

# 6. Performance

- Usar `next/font` e `next/image`; declarar dimensões e configurar `remotePatterns` restritos para imagens externas.
- Reservar `priority` para a imagem LCP. Demais imagens usam lazy loading.
- Não importar bibliotecas grandes em componentes compartilhados do layout raiz.
- Evitar hydration desnecessária, renderizações de listas extensas no cliente e efeitos para valores deriváveis durante a renderização.
- Respeitar os limites móveis de Core Web Vitals no percentil 75: **LCP ≤ 2,5 s, INP ≤ 200 ms e CLS ≤ 0,1**.
- Medir antes de otimizações complexas; não adicionar Web Workers, virtualização ou cache próprio sem evidência de necessidade.

# 7. Integração com a API

- Base HTTP prevista: `/api/v1` do backend NestJS, configurada por ambiente.
- A API usa o envelope `{ data, statusCode, message }`; services devem tratá-lo em um único lugar.
- Validar dados externos na borda antes de usá-los na UI. Se for necessária uma biblioteca de schema, adotar uma única solução no projeto.
- Preservar `null`/dados ausentes; não converter ausência de previsão em zero ou condição favorável.
- Não silenciar erros: exibir mensagem útil e permitir nova tentativa quando fizer sentido.

# 8. Implementação atual

## 8.1 Telas e rotas

| Rota | Conteúdo e comportamento |
| --- | --- |
| `/` | Cabeçalho compacto, pergunta principal, alternância entre busca e recomendação, praias populares/recentes e bloco “Não sabe onde ir?”. `?modo=recomendacao` abre o assistente. |
| `/recomendacoes` | Ranking produzido pela API, recomendação principal somente quando favorável, alternativas, métricas, justificativas, alertas, fontes e editor das escolhas. |
| `/praias/[slug]` | Identificação, objetivos, navegação por agora/hoje/amanhã/próximos dias, veredito, períodos, métricas, outros objetivos, alternativas, resumo diário, cadastro e fontes. |

As páginas usam Server Components e `Suspense`; somente busca, recentes, abas, assistente e editores são Client Components. `error.tsx`, `loading.tsx` e `not-found.tsx` cobrem os estados de rota. A data atual usa `await connection()` antes de `localDate()` para respeitar Cache Components no Next 16.

## 8.2 Parâmetros de URL

- Praia: `objetivo=relaxar|banho|surf|criancas`, `data=YYYY-MM-DD`, `periodo=agora|manha|tarde|dia`.
- Recomendações: os mesmos campos, exceto que o assistente oferece `manha|tarde|dia`; uma alternativa originada em “agora” usa `manha`.
- Valores inválidos são normalizados para `relaxar`, hoje e o período padrão da rota. Datas válidas vão de hoje até os próximos seis dias em `America/Sao_Paulo`.
- Exemplo: `/praias/canasvieiras?objetivo=banho&data=2026-11-25&periodo=tarde`.
- O assistente oferece hoje, amanhã e fim de semana; no sábado ou domingo, “fim de semana” usa o dia atual para nunca gerar data passada.

## 8.3 Contratos consumidos

Base: `API_URL`, com fallback local `http://localhost:3000/api/v1`. Não usar `NEXT_PUBLIC_*` para a URL interna.

| Método | Service | Cache |
| --- | --- | --- |
| `GET /praias` | `listBeaches()` | `use cache`, revalidação diária |
| `GET /praias/:slug` | `getBeach()` | `use cache`, revalidação diária |
| `GET /praias/:slug/condicoes?data&periodo` | `getBeachConditions()` | `use cache`, 15 minutos |
| `GET /praias/:slug/previsao?dias=1..7` ou `?data=YYYY-MM-DD` | `getBeachForecast()` | `use cache`, 15 minutos |
| `GET /recomendacoes?objetivo&data&periodo` | `getRecommendations()` | Sem cache (`no-store`); timeout de 90 s |

- `src/lib/api.ts` é o único ponto de transporte e desembrulha `{ data, statusCode, message }`.
- Services validam a resposta externa com type guards e parsers, sem adicionar uma biblioteca de schema.
- Tipos compartilhados estão em `src/types/api.ts` porque praias, condições e recomendações usam os mesmos contratos.
- `null` permanece `null` e aparece como “Indisponível”; nunca vira zero ou condição favorável.
- O cliente não calcula nota, situação, confiança ou ranking. Motivos e alertas vêm da API.
- O resumo de próximos dias usa uma única chamada `GET /praias/:slug/previsao?dias=4`, separa hoje e seleciona os três dias seguintes. Se a chamada falhar, cada linha preserva seu link e mostra “Prévia indisponível”.
- O modo `?data=YYYY-MM-DD` do mesmo endpoint é validado pelo parser para horários; a interface atual utiliza o modo `dias` no resumo.
- Condições e previsão preservam `status=fresh|stale|partial|failed`, `geradoEm`, `atualizadoEm`, `expiraEm` e `fontes`. Os quatro primeiros campos temporais podem ser nulos, exceto `status`.
- Nascer e pôr do sol são exibidos no resumo quando fornecidos. Como `/previsao` não retorna avaliações, não exibir favorabilidade nesse resumo nem calcular score no cliente; o veredito vem de `/condicoes`.

## 8.4 Busca e dados locais

- A filtragem usa o catálogo retornado por `GET /praias`, normaliza acentos/caixa e pesquisa nome, slug, região e, quando existirem, município e nomes alternativos.
- Regiões aparecem como resultados acionáveis e filtram os locais correspondentes. O parser já tolera `municipio`, `nomesAlternativos` e `segmentoDe` opcionais para evoluir o contrato sem duplicar catálogo no frontend.
- Antes da digitação aparecem até cinco recentes e os populares configurados em `src/config/product.ts`.
- Recentes usam apenas `localStorage`, chave `praia-certa:recent-beaches:v1`, máximo de cinco slugs. Não há login, cookies de perfil ou envio do histórico à API.
- Desktop: combobox com setas, Enter, Escape e painel sobreposto. Mobile: `<dialog>` em tela cheia, foco no campo, botão fechar, Escape e retorno pelo histórico.
- Não há busca HTTP por tecla: a interação filtra localmente o catálogo já validado no servidor.

## 8.5 Recomendações e detalhes

- O assistente tem três etapas (objetivo, data e período), resumo e edição antes do envio.
- A recomendação principal só recebe esse título para `muito_favoravel` ou `favoravel`. Se nenhuma opção for favorável, a página informa isso e apresenta as “menos desfavoráveis”, com sugestão de outro período.
- Cada resultado mostra condição textual antes dos números, justificativa, vento, ondas, chuva, alertas e ação de detalhes.
- `metricas.vento`, `metricas.ondas` e `metricas.chuva` vêm da API com rótulo, escala, índice atual e impacto por objetivo. O frontend preserva o número e apenas renderiza essas interpretações; não calcula faixas localmente. A intensidade física é igual entre objetivos e somente o impacto muda. O parser aceita respostas antigas sem `metricas` como fallback numérico, enquanto valor `null` aparece como “Indisponível”, sem escala ou impacto.
- Detalhes incluem rajadas e temperatura em apresentação secundária, avaliação dos demais objetivos e CTA que preserva objetivo/data/período nas alternativas. `/previsao` não recebe interpretações derivadas no cliente.
- `stale`, `partial`, `failed` e expiração geram avisos textuais em `SourceNote`; não há mais uma regra local de seis horas competindo com o status da API. Fontes, geração, atualização e validade usam horário de Brasília quando disponíveis.
- O aviso de balneabilidade retornado pela API é preservado. Não prometer segurança nem completar lacunas com texto editorial inventado.

## 8.6 Sistema visual e interação

Tokens em `src/app/globals.css`:

- Marca/títulos `#002B12`; ação `#00EA5A` sempre com texto `#002B12`; acento pontual `#B2FF13`.
- Fundo `#FFFFFF`; superfícies `#F7F7F7`; corpo `#101D1A`; bordas `#E1E5E1`; texto secundário `#46554F`.
- Positivo, atenção e negativo têm superfícies e textos próprios, sempre acompanhados por ícone e/ou condição textual.
- Fonte única Geist via `next/font`; sem gradientes, fotografias, glassmorphism ou identidade de terceiros.
- Conteúdo com 16 px laterais no mobile, máximo de 72 rem e 32 px a partir de 640 px. Controles interativos têm pelo menos 44 px.
- `Button` centraliza variantes, foco, pressionado, desabilitado e `loading` com `aria-busy` e bloqueio de segunda ação.
- Rolagem horizontal somente dentro dos seletores; safe areas na busca mobile; `prefers-reduced-motion` desativa movimento não essencial.

## 8.7 Testes e comandos

Stack de testes: Vitest, Testing Library, user-event e jest-dom, configurados em `vitest.config.mts` e `src/test/setup.ts`. Fixtures compartilhadas ficam em `src/test/fixtures.ts`.

```bash
npm run dev          # Next em desenvolvimento
npm run lint         # ESLint
npm run typecheck    # TypeScript estrito sem emitir arquivos
npm test             # suíte completa, uma execução
npm run test:watch   # desenvolvimento dos testes
npm run build        # build de produção
```

Para integração local, configurar `../api/.env` a partir do exemplo, subir PostgreSQL com `docker compose up -d postgres`, executar `npm run migration:run`, `npm run ingestion:run` e `npm run start` em `../api`. A API atual lê snapshots persistidos; sem a ingestão, condições/previsão podem retornar 503. No frontend, definir `API_URL` quando a API não estiver em `localhost:3000/api/v1`. Nenhuma variável pública ou login é necessário.

A suíte cobre os cinco endpoints de praias/recomendações e seus parâmetros, calendário, envelope/erros da API, metadados e métricas nulas, busca sem acentos e aliases, populares/regiões, teclado e recentes, dialog mobile, assistente e edição, botões, ranking favorável/desfavorável/vazio, previsão agregada, horários de sol e status `stale`/`partial`.

## 8.8 Limites da integração atual

Estes pontos **dependem do backend** e não devem ser simulados no frontend:

1. `PraiaResumoDTO` não publica `municipio`, `nomesAlternativos` ou `segmentoDe`; por isso a UI atual mostra nome e região. Ao publicar esses campos, o parser e a busca já os aproveitam.
2. O detalhe não publica acesso, estacionamento, acessibilidade, banheiros ou infraestrutura. A tela apresenta somente características disponíveis e informa a limitação explicitamente.
3. `/previsao` não inclui avaliações por objetivo; o resumo agregado mostra métricas e horários de sol, enquanto `/condicoes` fornece o veredito.
4. A API informa que o boletim recente de balneabilidade não está integrado; o frontend mantém o alerta e não trata a ausência como água própria para banho.

## 8.9 Evidências de validação desta entrega

- `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` concluídos com sucesso.
- Suíte final: 15 arquivos e 49 testes aprovados.
- API Nest atual consultada sem alterações no backend: `GET /health`, catálogo, detalhe, condições, previsão agregada e recomendações responderam 200 com o envelope esperado.
- As três telas foram renderizadas por HTTP contra essas respostas reais; a praia exibiu validade, próximos dias e horários de sol do novo endpoint.
- Navegador embutido em viewport móvel de 360 px: início, busca em tela cheia, busca sem acentos, navegação para Jurerê, veredito, métricas, alertas, próximos dias e fontes verificados visualmente.
- O painel do navegador ficou indisponível antes da captura visual final em desktop. Os breakpoints e a composição desktop estão implementados, mas uma revisão visual desktop continua sendo necessária no próximo ciclo de validação.
- `npm audit --omit=dev` reporta 4 vulnerabilidades moderadas na cadeia `shadcn` → `ts-morph`/`minimatch`. Não foi aplicada correção com breaking change ou `--force`; reavaliar quando houver atualização compatível.

# 9. Checklist mínimo de PR

- [ ] `npm run lint` sem erros.
- [ ] `npm run typecheck` sem erros.
- [ ] `npm test` concluído.
- [ ] `npm run build` concluído.
- [ ] Fluxo verificado em viewport móvel e desktop, incluindo loading/erro/vazio quando aplicável.
- [ ] Sem `"use client"` ou dependência nova sem justificativa.
- [ ] Justificativas, alternativas, unidades e atualização das previsões preservadas.
- [ ] Teclado, foco, contraste, reduced motion e textos alternativos verificados nas partes alteradas.
- [ ] Nenhum segredo exposto e nenhum login exigido no fluxo principal.
- [ ] Regras e mapa deste arquivo atualizados quando a estrutura ou convenção mudar.
