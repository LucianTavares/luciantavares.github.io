# B1 — Relatório do QA

## T1: Fundação do projeto e validação (2026-12-04)

**Veredito: aprovada, sem falhas.** S2 coberto. S31 coberto só na parte de versões e lockfile; o `npm audit` não foi verificado pelo QA e o cenário continua pendente até a T9.

**Ambiente:** Linux 7.0.0-44-generic, Node v24.20.0, npm 11.19.0, branch `feat/b1-base`, nada commitado (`main`, `origin/main` na referência local e `HEAD` em `bc65ab0`; `main..HEAD` = 0 commits; sem `fetch`).

### Cenários

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S2 | ✅ coberto | automatizado | `npm run validate` executado pelo QA, saída 0 (abaixo); arquivos iguais antes e depois |
| S31 (inicial) | ⏳ parcial: versões ✅, auditoria não verificada pelo QA | inspeção somente leitura | ver "S31" |

### S2: saída real

```
> typecheck
> tsc --noEmit

> lint
> biome ci .
Checked 16 files in 9ms. No fixes applied.

> test
> vitest run
 RUN  v5.1.2
 Test Files  1 passed (1)
      Tests  2 passed (2)
   Duration  1.36s
EXIT 0
```

"`lint` não altera arquivos":
- hash de `git status --porcelain --untracked-files=all` antes e depois: `3b17305990d0005db0f5ac56a80f8334c10a1b9839842dbdd2f0a55f1fbc1dc9`;
- hash do conteúdo de todos os arquivos (fora `node_modules/` e `.git/`) antes e depois: `3a0420bac0e4e64079602ecbae140912c3a385770ebf5f34cfaf6596286dba13`;
- `dist/` e `.ssr/` não existem depois da execução;
- o script é `biome ci .`.

Limite da prova: a execução foi sobre arquivos já conformes. O caminho de falha (arquivo com erro: saída diferente de zero e nada reescrito) não foi exercitado pelo QA.

Testes lidos (`src/App.test.tsx`): título como `h1` dentro de `main`; caracteres de marcação renderizados como texto. Rodam em jsdom (**simulado**) sobre um componente provisório: provam que a cadeia de teste funciona, não comportamento do site.

### S31: dependências

Verificado pelo QA:
- 17 dependências diretas, as mesmas dos ADRs 001 e 004, em versões exatas; 0 divergências entre `package.json`, `package-lock.json` e `node_modules`;
- raiz do lockfile igual ao `package.json` em `dependencies` e `devDependencies`; `npm ls --depth=0` com saída 0;
- lockfile v3, 150 entradas, todas com `resolved` em `registry.npmjs.org` e com `integrity`; nenhuma não opcional ausente ou com versão diferente da instalada;
- só `fsevents` (opcional) declara script de instalação;
- `engines` `>=24.15.0 <25` e `.nvmrc` `24`; Node local v24.20.0 atende.

Não verificado pelo QA:
- `npm audit`: não executado (fora do permitido nesta verificação). O "0 vulnerabilidades" é relato do Conductor (C7) registrado em `tasks.md`; a saída bruta não está anexada. Repetir na T9 e guardar a saída.
- Instalação limpa pelo lockfile (`npm ci`, C8): pendente (S1/T9). A raiz do lockfile não registra `engines`.

### Demais itens de "O que verificar" da T1

| Item | Resultado | Evidência |
| --- | --- | --- |
| Scripts `dev`, `build`, `preview`, `test`, `typecheck`, `lint`, `validate` | ✅ declarados conforme ADR 001; só `test`, `typecheck`, `lint` e `validate` executados | `package.json` |
| Biome ignora `design/`, `.beltcrew/`, `dist/`, `.ssr/` | ✅ por configuração | `biome.json` (também ignora `.claude/` e `index.html`, e não analisa Markdown) |
| `.gitignore` | ✅ | `git check-ignore`: ignora `node_modules/`, `dist/`, `.ssr/`, `.env`, `.env.local`, `npm-debug.log`; não ignora `design/`, `docs/`, `.beltcrew/`, lockfile, `.nvmrc`, `src/` |
| `config.json` e `AGENTS.md` (seções 2 e 3) | ✅ conforme "Atualização de configuração" | `git diff`; o apontamento do guia fica para a T3 |
| Site atual intocado | ✅ | `git diff --stat main -- app-ads.txt index.html _config.yml .claude` vazio; `app-ads.txt` com 58 bytes, sem quebra de linha final |
| `git diff --check` | ✅ sem saída | |

### Observações (não reprovam a T1)

- Os "16 arquivos" do lint incluem, pela contagem do QA sobre a árvore, cerca de 8 Markdown cuja análise está desligada. O código efetivamente coberto hoje é pequeno (4 arquivos TypeScript e os JSON).
- `index.html` está fora do lint temporariamente; a retirada da exclusão é verificação da T2.

### Pendências

- `build`, `dev` e `preview` não executados. O `build` referencia `src/entry-server.tsx`, `scripts/prerender.ts` e `scripts/check-dist.ts`, que ainda não existem (T2).
- S1, S3, S35 e a repetição de S31: tarefas seguintes. Nenhum roteiro manual é exigido na T1.

### Falhas

Nenhuma.

## T2: Rotas, pré-renderização e proteção do artefato (2026-12-04)

**Veredito: aprovada, sem falhas.** S4, S5, S35 cobertos; S33 coberto com evidência **simulada** no recorte da T2; S1 parcial (build local provado, instalação limpa pendente); partes da T2 de S28 e S30 cobertas.

**Ambiente:** Linux 7.0.0-44-generic, Node v24.20.0, npm 11.19.0, branch `feat/b1-base`, nada commitado (`HEAD`, `main` e `origin/main` local em `bc65ab0`; sem `fetch`).

### `npm run validate` executado pelo QA: saída real

```
> typecheck
> tsc --noEmit

> lint
> biome ci .
Checked 39 files in 22ms. No fixes applied.

> test
> vitest run
 RUN  v5.1.2
 Test Files  8 passed (8)
      Tests  99 passed (99)
   Duration  7.65s
EXIT 0
```

Antes e depois iguais: hash de `git status --porcelain --untracked-files=all` (`5941865a…`, o mesmo informado pelo Developer) e hash do conteúdo de todos os arquivos fora `node_modules/` e `.git/`, incluindo `dist/` e `.ssr/` (`e2f50a67…`).

### Origem da evidência do build

`npm run build` (C9) **não foi executado pelo QA**. Relato do Conductor, com aprovação do usuário: saída 0, Vite 8.4.1, "Pre-rendered 5 pages ... 404.html", "Artifact \"dist\" passed every check.", `HEAD` `bc65ab0` com mudanças não commitadas, Node v24.20.0. O QA inspecionou o `dist/` resultante só por leitura. Nenhum arquivo de `src/`, `scripts/`, `public/`, `index.html` ou das configurações de build tem data posterior à de `dist/index.html` (conferência por data de modificação).

### Cenários

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S1 | ⏳ parcial: build local ✅, instalação limpa pendente | real (C9 pelo Conductor) e inspeção do `dist/` pelo QA | 5 HTML nos caminhos da tabela de rotas, cada um com `data-route`, `h1` e `<head>` próprio; todos referenciam `/assets/index-Bl5-8alS.js`, que existe (221652 bytes); o link `/` da 404 aponta para arquivo existente; `.ssr/` fora de `dist/` e ignorado pelo git. Falta `npm ci` (C8, T9) e cópia limpa (S3): o build usou o `node_modules` já instalado e arquivos não commitados |
| S4 | ✅ coberto | automatizado (`src/app-ads.test.ts`, regras em `scripts/check-dist.test.ts`) e artefato real | `cmp` do QA entre `dist/app-ads.txt` e `git show origin/main:app-ads.txt`: idênticos; 58 bytes, sem quebra de linha final; sha256 `120ff296…` igual nos três (`dist/`, `public/`, `origin/main`); `git diff -M origin/main`: `R100 app-ads.txt public/app-ads.txt`. A resposta no endereço público fica para o M1 |
| S5 | ✅ coberto | automatizado, em pasta temporária (script do Vite substituído por um arquivo provisório) | artefato válido passa; casos negativos para cada regra listada no S5: gestão e ocultos (`AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `docs/`, `.beltcrew/`, `.claude/`), `design/`, `*-legal`, link simbólico, recurso externo em HTML e CSS, imagem em base64 ou externa, `href` vazio, com espaços ou `#`, rota ausente, sem conteúdo, sem título ou trocada, referência ausente, `app-ads.txt` alterado ou ausente |
| S33 | ✅ coberto no recorte da T2, **simulado** (jsdom) | automatizado (`src/hydration.test.tsx`) | as 5 rotas, mais a 404 em `/`, `/apps/com-deus/` e endereço profundo, hidratam sem erro recuperável nem `console.error`, reaproveitando o nó entregue; o caso com HTML alterado prova que a divergência é detectada. Pendente: tema claro salvo (T8) e hidratação no navegador sobre o build real (S18) |
| S35 | ✅ coberto | automatizado (`scripts/prerender.test.ts`, `scripts/check-dist.test.ts`) e revisão do script `build` | comandos reais em subprocesso: pré-renderização sai com 1 quando uma rota falha ou o renderizador não existe; `check-dist` sai com 1 com violação ou sem artefato; ambos saem com 0 no caso válido; nada é escrito se uma rota falha; `build` encadeia os quatro passos com `&&`. Um `npm run build` completo falhando não foi exercitado |
| S28 (parte da T2) | ✅ título, descrição, canônico, `noindex`, escape, `lang`, sem saída em `/en/`; ⏳ restante | automatizado (`src/head.test.ts`, `src/routes.test.ts`, `scripts/prerender.test.ts`) e artefato real | no `dist/`: `lang="pt-BR"` nas 5 páginas; 4 canônicos absolutos com barra final; 404 com `noindex` e sem canônico; títulos e descrições distintos; nenhum `/en/`. O escape de caracteres especiais é provado só no teste. Pendente: dicionário falso marcado e ausência do seletor (T6), menu (T7), estados do botão de tema (T8) |
| S30 (parte da T2) | ✅ título, descrição e `/app-ads.txt`; `/` gerada; ⏳ restante | automatizado e comparação do QA com `origin/main` | título e descrição de `dist/index.html` iguais aos de `git show origin/main:index.html`; `app-ads.txt` como em S4. Pendente: `#sobre`, `#trajetoria`, `#contato` **ainda não existem no artefato atual** (T6) e tema escuro sem preferência salva (T8) |

### Demais itens de "O que verificar" da T2

| Item | Resultado | Evidência |
| --- | --- | --- |
| `index.html` volta ao `lint`; `appType` conforme ADR 001 | ✅ | `biome.json` sem a exclusão; `vite.config.ts`: `mpa` no `preview`, `spa` nos demais |
| `_config.yml` removido | ✅ | `git status`: `D _config.yml` |
| Artefato sem arquivos de gestão, base64, Tailwind ou Google Fonts | ✅ no `dist/` atual | lista de arquivos: só `app-ads.txt`, os 5 HTML e 1 JS; as URLs `http(s)` no JS são de `react.dev/errors` e de namespaces do W3C |
| `git diff --check` | ✅ sem erro | |
| `preview` com 404 (`scripts/preview-not-found.ts`) | ⏳ **simulado** apenas | `scripts/preview-not-found.test.ts` usa requisição e resposta falsas; o servidor real é o S19 |

### Limites e observações (não reprovam a T2)

Obtidos por leitura do código, **sem execução**:
- `check-dist` aceitaria `href="/#"`: a regra de link provisório compara só com vazio e `#`, e `/#` resolve para `index.html`. O texto do S5 está atendido; considerar no S17 (T6), porque o AC16 fala em destino `#` vazio ou provisório.
- Em arquivos `.svg` avulsos, o `check-dist` procura apenas os hosts proibidos e `data:image`; outra referência externa dentro deles não é analisada. O S5 cita HTML e CSS; relevante se a T5 gerar SVG como arquivo.
- O ramo de `src/entry-server.tsx` que reúne erros de `onError` não tem teste próprio; os testes de falha usam um renderizador falso.

### Pendências e usuário

- S1 (cópia limpa e `npm ci`), S3, S18, S19, S33 com tema claro salvo, restante de S28 e S30.
- S39: o usuário ainda precisa confirmar os textos novos listados na evidência da T2 em `tasks.md`.
- Nenhum cenário da T2 exige roteiro manual agora; os manuais ficam para a T9.
- `dev` e `preview` não foram executados. Nada publicado.

### Falhas

Nenhuma.

## T3 e T4: CI, guia de publicação e identidade visual (2026-12-04)

**Veredito: T3 e T4 aprovadas no que pode ser verificado sem push e sem navegador; nenhuma falha.** S11 coberto; S27 parcial; S3, S7 e S8 pendentes; S6, S10 e S13 só preparados.

**Ambiente:** Linux 7.0.0-44-generic, Node v24.20.0, branch `feat/b1-base`, nada commitado (`HEAD`, `main` e `origin/main` em `bc65ab0`, conferido também por `git ls-remote`).

### `npm run validate` executado pelo QA: saída real

```
> typecheck
> tsc --noEmit

> lint
> biome ci .
Checked 48 files in 25ms. No fixes applied.

> test
> vitest run
 RUN  v5.1.2
 Test Files  10 passed (10)
      Tests  351 passed (351)
   Duration  7.36s
EXIT 0
```

Antes e depois iguais: hash de `git status --porcelain --untracked-files=all` (`0f3cbec3…`) e do conteúdo de todos os arquivos fora `node_modules/` e `.git/` (`d5c1bfb1…`).

### Cenários

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S3 | ⏳ pendente | real (GitHub Actions) | sem push: o remoto não tem `redesign` nem `feat/b1-base`; `gh run list` não mostra nenhuma execução de CI. Esperado |
| S7 | ⏳ pendente (CI nunca rodou; deploy só no M1) | real (consultas somente leitura do QA) e revisão dos YAML como apoio | `gh api .../pages`: `build_type: legacy`, origem `main`, `/`; `gh run list`: só execuções de `pages build and deployment`, nenhum `CI` ou `Deploy`; `origin/main` em `bc65ab0`. YAML: ver abaixo |
| S8 | ⏳ pendente: leitura e aceite do usuário | manual | conferência do QA por leitura contra o ADR 002: ordem do M1 (passos 1 a 7), as 3 situações de rollback e os sinais de saúde estão presentes; declara rollback não exercitado. Roteiro abaixo |
| S11 | ✅ coberto para os pares declarados | automatizado (`src/styles/tokens.test.ts`, `styles.test.ts`) | pares de texto (4,5:1) e indicadores (3:1) nos dois temas, pares do mockup reprovados, literais reprovados com casos negativos. Uso real: S29 e S36 |
| S27 | ⏳ parcial: automatizado ✅, manual/emulação pendente (T9) | automatizado e leitura do `dist/` | no CSS do build, rolagem suave e a transição de link estão dentro de `prefers-reduced-motion:no-preference`; busca do QA nos `.ts` e `.tsx` de `src/` (fora os testes) não achou rolagem ou animação por script. O efeito no navegador não foi observado |
| S6 (preparo) | ⏳ pendente (navegador, T9) | leitura do `dist/` do C9 | 18 referências `url()` no CSS (15 woff2 e 3 woff), todas arquivos locais existentes; 0 ocorrência de Google Fonts, Tailwind CDN ou `data:image` nos HTML, CSS e JS. Isso não prova as requisições nem o carregamento das fontes |
| S10 (preparo) | ⏳ pendente (manual, T9) | comparação do QA, por script de leitura, entre design system e `tokens.css` | 68 cores (dois temas) sem diferença; cores base dos apps e de destaque iguais; espaços, raios e movimento iguais. Tipografia conferida pelos testes e por leitura parcial do QA. Fidelidade visual não observada; componentes ainda não existem (T5) |
| S13 (preparo) | ⏳ pendente (manual, T9) | automatizado e leitura do `dist/` | 15 `@font-face`, 15 com `font-display:swap`; pilhas de reserva `Georgia, serif`, `system-ui, sans-serif`, `ui-monospace, monospace`. Fonte bloqueada ou lenta não exercitada |

### Build real (C9)

Não executado pelo QA. Relato do Conductor, com aprovação do usuário: `npm run build` saída 0, `check-dist` aprovado. Inspeção do QA, só leitura: `dist/` com 1,1 MB; CSS 11224 bytes; JS 221652 bytes; fontes Playfair, Poppins e Red Hat Mono em `dist/assets/`; as 5 páginas ligam o mesmo CSS e JS; `dist/app-ads.txt` idêntico (`cmp`) ao de `origin/main`; nenhum arquivo de `src/`, `scripts/`, `public/`, `index.html`, `vite.config.ts`, `package.json` ou `tsconfig.json` é mais novo que `dist/index.html`.

### T3: revisão dos YAML e do guia (apoio, não é prova de execução)

- `ci.yml`: PR para `main` e `redesign`, push em `redesign`; `contents: read`; `npm ci`, `validate`, `build`; não publica.
- `deploy.yml`: push em `main` e manual; job `deploy` com `needs: build`, `if: github.ref == 'refs/heads/main'`, ambiente `github-pages`, só `pages: write` e `id-token: write`; envia só `dist`; sem `include-hidden-files`; `concurrency: pages` sem cancelamento. Disparo manual em outra branch rodaria o build e enviaria o artefato, sem publicar.
- Os dois arquivos são lidos por um interpretador YAML (PyYAML) sem erro. Isso não valida o esquema do GitHub Actions.
- O texto de `app-ads.txt` escrito no guia é idêntico, byte a byte, ao do artefato.
- `AGENTS.md`: apontamentos para o guia nas seções 10 e 13 (o restante do diff é da T1). `git diff --check` sem erro.
- Não verificado pelo QA: notas de release e existência das tags das ações; execução real das ações; o `deploy.yml` de passagem do guia.

### ADR 004: linha de correção datada (conferida contra os tokens)

**Correta.** Razões WCAG calculadas pelo QA a partir dos valores de `tokens.css` no escuro:

| Superfície | `#D97745` | `#FFB694` |
| --- | --- | --- |
| `surface-bright` `#423732` | 3,66 | 6,78 |
| `surface-variant` `#55433B` | 2,96 | 5,49 |
| `surface-container-highest` `#3D332E` | 3,90 | 7,23 |
| demais (`lowest` a `high`, `surface`, `dim`, `background`) | 4,56 a 6,14 | 8,45 a 11,39 |

O valor "cerca de 3,0:1" em `surface-variant` é na verdade 2,96: fica abaixo também do mínimo de 3:1 para texto grande. `--color-accent-text-on-highest` (`#FFB694`) é testado nas três superfícies.

### Observações (não reprovam)

- Por leitura de `test-css.ts`, sem execução de caso: `literalScalesInCss` não analisa `font-weight`, `border-width`, `outline` nem larguras; um literal nessas propriedades passaria. Hoje `base.css` usa tokens nelas.
- O link usa `--color-accent-text`, que no escuro não atinge 4,5:1 em `highest`, `bright` e `variant`; um componente com link sobre essas superfícies precisa do token reforçado, e o teste de tokens não detecta o uso (conferir na T5/T6 e no S36).

### Roteiro manual: S8 (leitura do guia pelo usuário)

▶️ 1. Abrir `docs/publicacao-e-rollback.md`.
   - a. Em "Quem faz o quê" e "Antes de tudo", confirmar que está claro o que é seu e que nada de `redesign` vai para `main` antes do M1.
⏳ 2. Ler "Publicação do M1".
   - a. A ordem é: tag `pre-redesign`; PR só com o `deploy.yml` de passagem; mudar a origem do Pages; executar o fluxo; trazer `main` para `redesign`; merge com merge commit; verificar a saúde.
   - b. Você consegue seguir cada passo sem pergunta em aberto? Anotar a que sobrar.
⏳ 3. Ler "Sinais de saúde" e confirmar que os endereços e comportamentos listados são os que você quer conferir.
⏳ 4. Ler "Volta atrás": confirmar que entende as 4 situações, o aviso sobre a origem do Pages e o "reverter o revert", e que o rollback ainda não foi exercitado.
⏳ 5. Responder "aceito" ou listar o que falta. Não executar nenhum comando do guia agora.

### Pendências

- S3 e S7: commit, push e PR para `redesign` pelo usuário (a branch `redesign` precisa existir no remoto).
- S8: aceite do usuário.
- S6, S10, S13, S27 (manual), S12: navegador, na T9. `dev` e `preview` não executados.

### Falhas

Nenhuma.

## T5: Componentes e ícones, e registro de S3 e S7 (2026-12-04)

**Veredito: T5 aprovada, sem falhas.** S9 coberto, **simulado** (jsdom). S11 estendido aos componentes (automatizado). S10 e S36 pendentes. S3 coberto (**real**) e S7 coberto no que cabe ao B1 (**real**), ambos para o commit `0a748c0`, que **não contém a T5**. Substitui as linhas pendentes de S3 e S7 na seção anterior.

**Ambiente:** Linux 7.0.0-44-generic, Node v24.20.0, branch `feat/b1-base`, `HEAD` em `0a748c0`, T5 sem commit.

### `npm run validate` executado pelo QA: saída real (sem os códigos de cor)

```
> typecheck
> tsc --noEmit

> lint
> biome ci .
Checked 63 files in 11ms. No fixes applied.

> test
> vitest run
 RUN  v5.1.2
 Test Files  12 passed (12)
      Tests  442 passed (442)
   Duration  3.61s
EXIT 0
```

Antes e depois iguais: hash de `git status --porcelain --untracked-files=all` (`836e9d49…`) e do conteúdo de todos os arquivos fora `node_modules/` e `.git/` (`fdcf4948…`). `git diff --check` sem erro.

### Cenários

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S9 | ✅ coberto, **simulado** | automatizado (`src/components/components.test.tsx`, jsdom) | link com endereço e botão sem ele (primário e secundário); botão com `type="button"` acionado por Enter; atributos de link repassados; botão só de ícone nomeado pelo rótulo, com `aria-expanded` e clique; selo neutro e destaque; ponto e 12 ícones com `aria-hidden`; cartão estático, com ações (3 apps) e clicável como um único link; níveis de título 1 a 3 separados do tamanho; `em` no título; parágrafo e rótulo |
| S11 (extensão) | ✅ coberto (automatizado) | `src/styles/styles.test.ts` (varre todos os `.css` e `.ts`/`.tsx` de `src/`) e `components.styles.test.ts` | os `.module.css` entram na auditoria de cor e escala literal, movimento e recurso externo; classes de cada variação declaradas; ponteiro não troca a cor do texto em botão e cartão-link e há outro sinal. Os dois tokens novos são de tamanho e deslocamento, sem cor |
| S10 | ⏳ pendente | manual (T9) | nenhum componente foi visto em navegador. Os componentes ainda não são importados por páginas (busca do QA fora de `src/components/` sem resultado) |
| S36 | ⏳ pendente | manual (T9) | ver a observação de contraste abaixo |

### Demais itens de "O que verificar" da T5 (somente leitura)

- Nenhum texto fixo nos componentes: lidos os 6 `.tsx`/`.ts`; texto e nomes vêm de `children` e `label`.
- Ícones: `sha` dos 12 SVG consultados pelo QA na API do GitHub no commit `10ecc147…`, iguais aos fixados no teste, que remonta cada SVG a partir de `icon-paths.ts`. Os 10 nomes encontrados nos `code.html` do mockup estão no conjunto; `close` e `dark_mode` são os adicionais.
- Licença: `public/licenses/apache-2.0.txt` com 11357 bytes e blob `7a4a3ea2…`, igual ao `sha` e tamanho do `LICENSE` consultado na API no mesmo commit. `THIRD-PARTY-NOTICES.md` registra origem e licença.
- Sem fonte de ícones, base64 ou importação de `design/` em `src/components/` (teste). `package.json` sem alteração.

### Limites e observações (não reprovam)

- S9: nem toda variação é renderizada em teste. Dos tamanhos de título, só `display` e `title-md`; dos tons de rótulo, `primary` e o padrão; cartão estático com `app` e sem ações não é renderizado. Para essas, a prova é o tipo estático e a presença da classe no CSS. O uso nas páginas começa na T6.
- S9: `IconButton` exige `label` pelo tipo, mas nada impede uma cadeia vazia. Conferir os rótulos reais na T7 e na T8.
- Contraste no tema claro, calculado pelo QA a partir de `tokens.css` (não são pares declarados no teste): a borda de ponteiro `--color-accent` sobre `surface-container-low` dá **2,85:1** (cartão-link, botão secundário e botão de ícone; 5,42:1 no escuro). As bordas de ponteiro por app dão 1,54 a 1,90:1 no claro, em cartão estático, que não é acionável. Conferir no S36 se o sinal de ponteiro é perceptível.
- `dist/` é anterior à T5: `dist/licenses/` não existe. A cópia da licença para o artefato e a preservação do comentário `@license` no JS estão **pendentes** (build na T6 ou T7). O teste novo do `check-dist` prova só que o arquivo é aceito (**simulado**, pasta temporária); sua ausência não reprovaria o artefato.

### S3 e S7: evidência real (consultas somente de leitura do QA, `gh` e `git ls-remote`)

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S3 | ✅ coberto para `0a748c0` | **real** (GitHub Actions) | execução `47465404633`, fluxo `CI` (`.github/workflows/ci.yml`), `run_number` 1, evento `pull_request`, branch `feat/b1-base`, `head_sha` `0a748c0`, `success`. PR #2 aberto, `feat/b1-base` para `redesign`, sem merge, verificação "Validate and build" `SUCCESS`. Log lido pelo QA: Node v24.22.3; `npm ci` com "found 0 vulnerabilities"; `validate` com 48 arquivos no lint, 10 arquivos e 351 testes; `build` com "Pre-rendered 5 pages" e "Artifact \"dist\" passed every check." |
| S7 | ✅ coberto no que cabe ao B1; deploy em si ⏳ pendente (M1) | **real** (consultas) e revisão dos YAML na seção anterior como apoio | 5 execuções no repositório: 1 `CI` e 4 `pages build and deployment` em `main`; nenhuma de deploy do `deploy.yml`; fluxos registrados: só `CI` e `pages-build-deployment`. Implantação `github-pages` mais recente: `bc65ab0`, `main`, anterior à execução do CI. `origin/main` em `bc65ab0` (`ls-remote`); `origin/redesign` existe em `bc65ab0`. Pages: `build_type: legacy`, origem `main` `/` |

O S3 também mostra instalação, validação e build em cópia limpa nesse commit (apoia o S1). O CI precisa rodar de novo quando a T5 for enviada. Configuração do `deploy.yml` (só `main`, só `dist/`, permissões) continua provada apenas por leitura até o M1.

### Pendências

- S10 e S36: navegador, na T9.
- `dist/licenses/apache-2.0.txt` e comentário `@license`: próximo build.
- CI sobre a T5: depois de commit e push do usuário.
- S8: aceite do usuário.

### Falhas

Nenhuma.
