# 001 — Build, pré-renderização estática, rotas, SEO e comandos de validação

- **Date:** 2026-12-04
- **Status:** accepted (usuário, 2026-12-04)

## Contexto

O site passa a ser React + TypeScript (decisão de 2026-12-04) e continua no GitHub Pages, que só serve arquivos estáticos. São poucas páginas (Home, 3 detalhes de app, "não encontrado"), sem dados em tempo de execução, e a única interação prevista é tema, menu no celular e, no B4, um link de idioma.

O B1 precisa de: build reproduzível e comandos de teste, tipos e lint (AC2); conteúdo legível no HTML antes do JavaScript (AC26); abrir ou recarregar um endereço interno igual a navegar até ele (AC18); 404 no mesmo layout (AC17); nenhuma rota sobre as páginas legais de outros repositórios (AC5); título e descrição por página; Lighthouse acima de 90 (AC27).

Ambiente local: Node v24.20.0, npm 11.19.0.

## Decisão

### Ferramentas

Vite com React e TypeScript, sem framework de aplicação e **sem biblioteca de rotas**. Versões estáveis consultadas no registro do npm em 2026-12-04, fixadas de forma exata, com `package-lock.json` versionado e instalação por `npm ci`.

| Pacote | Versão | Tipo | Por que é necessário |
| --- | --- | --- | --- |
| `react`, `react-dom` | 19.3.1 | runtime | requisito do projeto |
| `vite` | 8.4.1 | dev | servidor de desenvolvimento e build |
| `@vitejs/plugin-react` | 6.3.1 | dev | atualização rápida de componentes no desenvolvimento |
| `typescript` | 7.0.2 | dev | checagem de tipos |
| `@types/react` / `@types/react-dom` | 19.3.3 / 19.3.0 | dev | tipos |
| `@types/node` | 24.19.4 | dev | tipos dos scripts de build |
| `vitest` | 5.1.2 | dev | testes, reaproveitando a configuração do Vite |
| `jsdom` | 31.0.1 | dev | DOM nos testes (exige Node 24.15 ou superior) |
| `@testing-library/react` / `dom` / `user-event` | 16.3.3 / 10.4.2 / 14.6.14 | dev | testes por comportamento, incluindo teclado |
| `@biomejs/biome` | 2.6.10 | dev | lint e formatação, com regras de hooks e de acessibilidade, em um único pacote |

Fontes (também dependências) estão no ADR 004. Node fixado em `.nvmrc` (24) e em `engines` (`>=24.15.0 <25`).

Antes de codar, ler a documentação das versões instaladas: [Vite SSR/SSG](https://vite.dev/guide/ssr), [`prerender` do React](https://react.dev/reference/react-dom/static/prerender), [`hydrateRoot`](https://react.dev/reference/react-dom/client/hydrateRoot), [Vitest](https://vitest.dev), [Biome](https://biomejs.dev/linter/). Atenção no TypeScript 7: `types` passa a ser `[]` por padrão (declarar `vite/client` e `node`), `rootDir` passa a ser `./` e `baseUrl` deixou de existir ([anúncio](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)).

### Pré-renderização

Site de várias páginas gerado no build, cada uma hidratada pelo React:

1. `vite build` gera o cliente em `dist/`.
2. `vite build --ssr src/entry-server.tsx --outDir .ssr` gera o renderizador, fora do que é publicado.
3. `node scripts/prerender.ts` percorre a tabela de rotas, renderiza cada uma com `prerenderToNodeStream` (`react-dom/static`) e grava o HTML usando o `index.html` do cliente como modelo (marcadores para `lang`, `<head>`, rota e corpo). O Node 24 executa `.ts` sem ferramenta extra; só `.ts` com sintaxe apagável, nunca `.tsx`.
4. `node scripts/check-dist.ts` falha o build se o artefato violar as proteções (abaixo).

O HTML grava a rota em um atributo (`data-route`) do elemento raiz, e o cliente hidrata a partir dele, não do endereço. Assim a `404.html`, servida em qualquer caminho, não gera divergência de hidratação. No desenvolvimento o elemento raiz está vazio e o cliente resolve a rota pelo caminho. Usar `appType: 'spa'` no desenvolvimento e `'mpa'` no `preview`, para o preview não responder a Home em endereço inexistente.

### Rotas

Uma única tabela tipada (`src/routes.ts`) define identificador, idioma, caminho e arquivo gerado.

| Rota | Arquivo |
| --- | --- |
| `/` | `dist/index.html` |
| `/apps/com-deus/` | `dist/apps/com-deus/index.html` |
| `/apps/movimentos-de-amor/` | `dist/apps/movimentos-de-amor/index.html` |
| `/apps/glicemia-facil/` | `dist/apps/glicemia-facil/index.html` |
| não encontrado | `dist/404.html` |

- Navegação por `<a href>` comum, com carregamento de documento. Links do header: `/#sobre`, `/#apps`, `/#opensource`, `/#trajetoria`, `/#contato` (funcionam de qualquer página; na própria Home não recarregam). Os identificadores valem para todos os idiomas, e `#sobre`, `#trajetoria` e `#contato` já existem no site atual.
- Endereços de páginas sempre com barra final.
- `base` do Vite é `/` (site de usuário).
- Reservados: `/com-deus-legal/`, `/movimentos-de-amor-legal/`, `/glicemia-facil-legal/` e `/app-ads.txt`. Links para as páginas legais são `<a href>` comuns.
- Páginas dos apps ficam sob `/apps/`. Não criar repositórios com GitHub Pages chamados `apps`, `en` ou `assets`, porque ocupariam o mesmo endereço.
- A navegação precisa estar no HTML entregue e utilizável no celular mesmo sem JavaScript.

### SEO (base; o B5 completa)

Cada rota fornece, a partir do conteúdo do idioma (ADR 003): `<html lang>`, `<title>`, `meta description` e link canônico absoluto em `https://luciantavares.github.io`. A `404.html` leva `noindex` e não tem canônico. A Home do B1 mantém título e descrição do site atual. Sitemap, `robots.txt`, Open Graph e dados estruturados entram no B5, gerados pela mesma tabela de rotas e pelo mesmo montador de `<head>`, com escape de texto.

### Comandos

| Script | Faz |
| --- | --- |
| `dev` | servidor de desenvolvimento |
| `build` | cliente, renderizador, pré-renderização e verificação do artefato |
| `preview` | serve `dist/` localmente |
| `test` | `vitest run` |
| `typecheck` | `tsc --noEmit` |
| `lint` | `biome ci .` (não altera arquivos) |
| `validate` | `typecheck`, `lint` e `test` |

`validate` não faz build, para continuar sem efeitos colaterais; o build roda no CI (ADR 002) e localmente com aprovação. Quem implementar atualiza `.beltcrew/config.json` e o `AGENTS.md` com esses comandos. O Biome ignora `design/`, `.beltcrew/`, `dist/` e `.ssr/`.

`check-dist` confere: `dist/app-ads.txt` com o conteúdo exato de hoje (AC3); ausência de `AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `docs/`, `.beltcrew/`, `design/` (AC4) e de entradas `*-legal` (AC5); ausência de Tailwind CDN, Google Fonts e outros scripts ou estilos externos (AC6); nenhum `href="#"` ou vazio (AC16); todas as rotas geradas, com conteúdo e título; arquivos referenciados presentes.

Lighthouse (AC27) é medido sobre o `preview`, pelo Chrome DevTools ou CLI avulsa, sem virar dependência.

## Alternativas consideradas

- **React Router 8 em modo framework (`ssr: false` + `prerender`).** Oficial e mantido, com metadados por rota e transições sem recarregar. Perdeu: acrescenta `react-router`, `@react-router/dev` (com cerca de 25 dependências diretas) e pacotes de servidor, exige Node 22.22+, impõe convenções e saída próprias e muda de versão maior com frequência. Para 5 páginas estáticas, o ganho é só a transição, e a navegação no cliente ainda exigiria cuidado para não capturar `/…-legal/`.
- **Astro com ilhas React.** Entrega quase zero JavaScript e resolve o estático nativamente. Perdeu: o pedido é reconstruir em React; haveria dois modelos de componente.
- **Next.js com exportação estática.** Perdeu: muito peso e recursos que o GitHub Pages não executa.
- **SPA do Vite com truque de `404.html`.** Perdeu: conteúdo não vem no HTML (AC26) e rotas internas respondem status 404 (ruim para busca).
- **React só no build, sem hidratação, com um script pequeno para tema e menu.** Seria o mais leve. Perdeu: a interação sairia do React e dos testes de componente, e qualquer recurso interativo futuro exigiria refazer a base. Continua sendo a saída se a performance não passar de 90.
- **TypeScript 6.0 + ESLint 10 + typescript-eslint.** Ecossistema de regras maior e regras com tipos. Perdeu: são cinco ou mais pacotes; o typescript-eslint 8.74 só aceita TypeScript abaixo de 6.1 e o `eslint-plugin-jsx-a11y` 6.10 só aceita ESLint até a 9.
- **Jest.** Perdeu: exigiria uma segunda configuração de transformação.

## Consequências

- Poucas dependências e nenhum código de rotas de terceiros no navegador.
- Passamos a manter cerca de cem linhas de scripts de pré-renderização e verificação, que precisam de teste.
- Trocar de página recarrega o documento: não há transição animada nem estado em memória entre páginas. O que precisa persistir vai para o armazenamento do navegador, com tratamento do cache de voltar/avançar (ADR 004).
- O React inteiro (algumas dezenas de KB comprimidos) é baixado para pouca interação.
- Componentes não podem ler `window`, `localStorage` ou data atual durante a primeira renderização.
- O desenvolvimento não pré-renderiza; erros de renderização no servidor e de hidratação só aparecem no `build` e no `preview`.
- O `preview` não reproduz exatamente o GitHub Pages (404 e redirecionamento da barra final): conferir na publicação.
- O Biome tem menos regras que o conjunto ESLint e quase nenhuma baseada em tipos. O TypeScript 7.0 ainda não tem API programática estável: uma ferramenta futura que dependa dela exigirá a 6.0 ou a 7.1.
- Instalar dependências, rodar build e `preview` exige aprovação; revisar com `npm audit`.

## Quando revisitar

- Mais de cerca de 15 páginas, blog, conteúdo carregado em tempo de execução ou pedido de transições entre páginas (reavaliar React Router ou Astro).
- Lighthouse de Performance abaixo de 90 por causa de JavaScript.
- Regra de qualidade importante que o Biome não ofereça.
