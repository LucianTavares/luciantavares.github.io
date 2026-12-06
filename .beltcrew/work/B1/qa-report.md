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

## T6: Estrutura navegável e licenças OFL-1.1 (2026-12-04)

**Veredito: T6 e licenças aprovadas pelo QA na parte automatizada e no artefato; nenhuma falha encontrada.** A conferência em navegador (C11) está **pendente**: o servidor de `preview` foi iniciado para o usuário e encerrado a pedido dele, sem resultados detalhados. Erro de hidratação ou falha de navegação nessa conferência reabre a T6.

**Ambiente:** Linux 7.0.0-44-generic, Node v24.20.0, branch `feat/b1-base`, `HEAD` em `ae696e5`, T6 sem commit.

### `npm run validate` executado pelo QA: saída real (sem os códigos de cor)

```
> typecheck
> tsc --noEmit

> lint
> biome ci .
Checked 80 files in 13ms. No fixes applied.

> test
> vitest run
 RUN  v5.1.2
 Test Files  15 passed (15)
      Tests  521 passed (521)
   Duration  3.94s
EXIT 0
```

Antes e depois iguais: hash de `git status --porcelain --untracked-files=all` (`6120bd6e…`) e do conteúdo de todos os arquivos fora `node_modules/` e `.git/` (`af86474d…`). `git diff --check` sem erro.

### Build real (C9)

Executado pelo Conductor com aprovação do usuário, não pelo QA: saída 0, 5 páginas, `check-dist` aprovado. Conferência do QA sobre o `dist/`, só leitura: nenhum arquivo de `src/`, `scripts/`, `public/`, `index.html`, `vite.config.ts` ou `package.json` é mais novo que `dist/index.html`; os 4 textos de licença são idênticos a `public/licenses/` (`cmp`); o JS tem o comentário `@license Apache-2.0, full text at /licenses/apache-2.0.txt` (e 5 `@license React`); os 5 HTML têm `lang="pt-BR"`, `data-route` e `data-year="2026"`; `app-ads.txt` idêntico ao de `origin/main` (`bc65ab0`, referência local).

### Cenários

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S5 | ✅ coberto para as regras | automatizado (`scripts/check-dist.test.ts`, artefato em pasta temporária, **simulado**); artefato real no C9 | passa a reprovar endereço terminado em `#` (`/#` e `https://example.com/#`) e rota com `main` vazio ou ausente mesmo com header e footer; artefato com os 4 textos de licença é aceito |
| S14 | ✅ coberto, **simulado** | automatizado (`src/layout/navigation.test.tsx`, HTML pré-renderizado em jsdom) | nas 5 saídas: marca para `/` e os 5 itens `/#…`; cada alvo existe uma vez na Home; sem botão, seletor ou `/en`. No `dist/` real os mesmos endereços e `id` aparecem (leitura do QA). Rolagem até a âncora e header fixo: S18, pendente |
| S16 | ✅ coberto, **simulado** | automatizado (`navigation.test.tsx` e `src/hydration.test.tsx`, relógio controlado) | dois textos do footer; virada de ano, ano anterior no visitante, anos depois e mesmo ano, sem erro recuperável nem `console.error`; caso sem `data-year` prova que a divergência seria detectada. Hidratação no navegador: S18, pendente |
| S17 | ✅ coberto | automatizado (`navigation.test.tsx`, `src/content/links.test.ts`, `check-dist.test.ts`) | os 3 endereços exatos em `links.ts`, único arquivo fonte que os escreve; regra sobre os links das 5 saídas, com pelo menos 7 por página e 8 casos negativos. As páginas ainda não renderizam e-mail nem perfis; nos 5 HTML do `dist/` não há `href` vazio, com `#` final ou caminho legal. Abrir os destinos: B2 e M1 |
| S28 (parte da T6) | ✅ coberto na parte da T6 | automatizado (dicionário marcado, `head.test.ts`), **simulado** (jsdom) | nenhum texto na tela, em atributos de texto ou no `<head>` fora do dicionário nas 5 rotas, com caso negativo; título, descrição, canônico, `noindex` e escape testados. No `dist/`: canônico em 4 páginas, `404` com `noindex` e sem canônico, nenhuma saída em `/en/`. Menu (T7) e botão de tema (T8): pendentes |
| S30 (parte da T6) | ✅ coberto na parte da T6; tema ⏳ (T8) | automatizado e leitura do `dist/` contra `origin/main` | `index.html` de `origin/main` tem `sobre`, `trajetoria` e `contato`; os três existem na Home do `dist/`; título e descrição iguais; `app-ads.txt` idêntico. Troca sobre o site publicado, com cache: M1 |
| S33 | ✅ continua passando, **simulado** | automatizado (`hydration.test.tsx`) | 5 rotas e a `404` em `/`, `/apps/com-deus/` e endereço profundo, sem erro; nós entregues reaproveitados. Tema claro salvo depende da T8; confirmação no build: S18 |
| Licenças OFL-1.1 | ✅ coberto | automatizado (`src/styles/font-licences.test.ts`) e **real** (artefato do C9) | os 3 textos iguais, byte a byte, ao `LICENSE` dos pacotes 5.3.0 instalados (`cmp`; blobs `a1986906…`, `3c49f41b…`, `d0a53ffa…`), com os avisos de direitos autorais; apontados em `THIRD-PARTY-NOTICES.md`; presentes e idênticos em `dist/licenses/`. Endereços no site publicado: só no M1 |
| Licença Apache 2.0 e `@license` (pendência da T5) | ✅ coberto | **real** (artefato do C9) | `dist/licenses/apache-2.0.txt` idêntico; comentário no JS gerado. Fecha a pendência da T5 |

### Limites e observações (não reprovam)

- O `check-dist` não exige os textos de licença nem o `@license` no JS: os testes provam que os arquivos são aceitos e que `public/` está correto, mas a perda no artefato só seria vista por conferência manual como a deste C9.
- Header: `--size-header` (4rem; 7rem até 760px) é uma altura suposta; o header usa `min-height` e quebra linha. O jsdom não calcula layout: título de âncora escondido sob o header, quebra em 320px, em 761px e com fonte a 200% não foram verificados (S12, S18, S40).
- `.claude/agent-memory/beltcrew-tech-lead/` aparece como não rastreado; conferir antes de um commit (ficou fora do anterior).

### Cenários de navegador: ⏳ pendentes (usuário)

S12, S18, S19, S25, S39 e S40, além de S6, S10, S13, S27 e S36, seguem para a T9. Nenhum resultado foi informado; nada aqui é considerado observado.

### Roteiro manual: conferência da T6 no `preview` (C11, pede nova aprovação para iniciar)

Registrar navegador e versão. Usar o build do C9; encerrar o servidor ao fim.

▶️ 1. Abrir a Home no endereço do `preview`, com o console aberto, e recarregar.
   - a. Esperado: header com "LT / engenharia" e 5 itens, 5 seções só com título, footer com os dois textos e o ano atual; nenhum erro no console, inclusive de hidratação.
⏳ 2. Reduzir a altura da janela e clicar em cada item do header (S18).
   - a. Esperado: o título da seção fica visível logo abaixo do header, que permanece fixo.
⏳ 3. Digitar `/apps/com-deus/`, `/apps/movimentos-de-amor/` e `/apps/glicemia-facil/` e recarregar cada um (S19).
   - a. Esperado: nome do app, mesmo layout, console sem erros. Clicar em "Trajetória" leva à Home na seção. Testar um deles sem a barra final e anotar o que acontece.
⏳ 4. Abrir `/nao-existe` e `/a/b/c` (S19).
   - a. Esperado: "Página não encontrada" com estilos e o botão de volta à Home funcionando. O aviso de status 404 do próprio documento é esperado; anotar qualquer outro erro.
⏳ 5. Na Home recarregada, usar só o teclado: `Tab` e `Enter` (S25).
   - a. Esperado: "Pular para o conteúdo" aparece primeiro, depois marca e 5 itens, sempre com foco visível; `Enter` no primeiro leva ao conteúdo.
⏳ 6. No modo responsivo, testar 320, 360, 760, 761 e 1280px (S12).
   - a. Esperado: sem rolagem horizontal nem sobreposição; repetir o passo 2 em 320px.
⏳ 7. Configurar a fonte padrão do navegador em 200% e ver 360 e 1280px (S40).
   - a. Esperado: nenhum texto cortado ou sobreposto; título de âncora ainda visível.
⏳ 8. Ler todas as rotas (S39).
   - a. Esperado: nenhum dado fictício ou afirmação não confirmada; confirmar os textos "Pular para o conteúdo", "Navegação principal" (nome para leitor de tela) e os títulos das seções.

Os temas claro, o menu do celular e o botão de tema ainda não existem (T7 e T8); as partes correspondentes ficam para a T9.

### Falhas

Nenhuma.

## T7: Menu do celular, favicon e `check-dist` com licenças (2026-12-04)

**Veredito: T7 e os dois acréscimos aprovados pelo QA na parte automatizada e no artefato; nenhuma falha encontrada.** O comportamento em navegador está **pendente**: o C11 está no ar para o usuário, que até agora informou só que as seções têm apenas títulos e que não há botão de tema (os dois esperados nesta fase). Nada além disso é considerado observado.

**Ambiente:** Linux 7.0.0-44-generic, Node v24.20.0, branch `feat/b1-base`, `HEAD` em `ae696e5`, T6 e T7 sem commit.

### `npm run validate` executado pelo QA: saída real (sem os códigos de cor)

```
> typecheck
> tsc --noEmit

> lint
> biome ci .
Checked 85 files in 15ms. No fixes applied.

> test
> vitest run
 RUN  v5.1.2
 Test Files  17 passed (17)
      Tests  571 passed (571)
   Duration  4.90s
EXIT 0
```

Antes e depois iguais: hash de `git status --porcelain --untracked-files=all` (`37457175`) e do conteúdo de todos os arquivos fora `node_modules/` e `.git/` (`9c6caf55`). `git diff --check` sem erro. Execução dirigida (`menu`, `navigation`, `check-dist`, `favicon`, `hydration`): 5 arquivos, 156 testes passando.

### Build real (C9) e `preview` (C11)

C9 executado pelo Conductor com aprovação do usuário, não pelo QA: saída 0 e `check-dist` aprovado. Conferência do QA, só leitura, sobre o `dist/`: nenhum arquivo de `src/`, `scripts/`, `public/`, `index.html`, `vite.config.ts` ou `package.json` mais novo que `dist/index.html`; `favicon.svg` idêntico a `public/` e ligado nos 5 HTML; 4 licenças idênticas (`cmp`); `@license Apache-2.0` no JS; `app-ads.txt` idêntico ao de `origin/main` (`bc65ab0`, referência local); os 5 HTML têm `lang="pt-BR"`, 5 links `/#…`, nenhum `<button>`, nenhum `data-menu` e um único script (módulo externo); o CSS gerado contém as regras que escondem a lista só com `data-menu=closed`, mostram o botão e ajustam `--size-header`.

Requisições `GET` do QA ao `preview` já aberto em `localhost:4173` (**real** quanto ao servidor local; não é navegador; servidor não iniciado nem encerrado pelo QA):

| Endereço | Resposta |
| --- | --- |
| `/` | 200, idêntico a `dist/index.html` |
| `/favicon.svg` | 200 `image/svg+xml`, idêntico a `public/favicon.svg` |
| `/apps/com-deus/` | 200 |
| `/apps/com-deus` (sem barra) | 404 com o corpo de 1954 bytes, o tamanho da `404.html` (já previsto na T2; o GitHub Pages pode diferir, conferir no M1) |
| `/nao-existe`, `/a/b/c` | 404, 1954 bytes |
| `/licenses/apache-2.0.txt`, `/licenses/ofl-1.1-poppins.txt`, `/app-ads.txt` | 200 |

### Cenários

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S15 | ✅ coberto no comportamento, **simulado**; toque em aparelho real ⏳ (M1) | automatizado (`src/layout/menu.test.tsx`, jsdom + `user-event`) | abre e fecha por clique, Enter e espaço; `aria-expanded` e `aria-controls`; fechado, nenhum item no foco; aberto, itens logo após o botão; Esc devolve o foco ao botão e não o tira de outro lugar; escolher item fecha e leva o foco à seção (ou ao botão, em outra página); tecla modificadora mantém aberto; fecha quando o foco sai, em `popstate`, em `pageshow` persistido e ao passar de 760px. Limite: as regras `display` do CSS são aplicadas à mão pelo teste, e `matchMedia`, `popstate` e `pageshow` são disparados artificialmente |
| S28 (extensão) | ✅ coberto até a T7, **simulado**; botão de tema ⏳ (T8) | automatizado (`navigation.test.tsx`, dicionário marcado) | 5 rotas com o menu aberto sem texto nem atributo de texto fora do dicionário. O `<title>LT</title>` do `favicon.svg` está no arquivo de imagem, fora do dicionário e do texto das páginas |
| S5 (extensão) | ✅ coberto: regras **simuladas**, artefato **real** | automatizado (`scripts/check-dist.test.ts`, pasta temporária) e C9 | cada um dos 4 textos ausente reprova; cada um vazio reprova; JS sem `@license Apache-2.0` reprova, inclusive com outros avisos ou com o aviso só no HTML; favicon ausente reprova; a lista exigida é igual ao conteúdo de `public/licenses/`. Limites: o `check-dist` confere presença e conteúdo não vazio, não o texto (a igualdade foi conferida por `cmp`); a ligação do favicon nas páginas é garantida pelo teste, não pelo `check-dist` |
| Favicon (decisão do usuário) | ✅ arquivo e ligação; aparência ⏳ usuário | automatizado (`src/styles/favicon.test.ts`) e **real** (artefato e `preview`) | SVG só com formas, cores iguais a `--color-accent` e `--color-surface` do tema escuro; servido com tipo correto. A conferência visual na aba, pedida na decisão, não foi informada |
| S33, S14, S16 | ✅ continuam passando, **simulados** | automatizado | hidratação das 5 rotas sem erro; o botão só aparece após a hidratação, sem erro recuperável. Console no build real: ⏳ (S18) |
| S20 | ⏳ pendente | manual | preparo **simulado** e leitura do `dist/`: sem botão, 5 itens entregues |
| S25 | ⏳ pendente | manual | preparo **simulado** (ordem de foco, pular para o conteúdo); foco visível só em navegador; tema claro depende da T8 |
| S32 | ⏳ pendente | manual | preparo igual ao S20; parte "com tema claro salvo" depende da T8 |
| S34 | ⏳ pendente | manual | preparo **simulado** (760px, histórico) e por leitura do CSS (rolagem da lista em tela baixa, altura do header para âncoras). jsdom não calcula layout |

S6, S10, S12, S13, S18, S19, S27, S36, S39 e S40 seguem pendentes. O texto novo "Menu" entra no S39.

### Observações por leitura do código (não testadas, não reprovam)

- Com script atrasado no celular: se o foco já estiver em um item quando o script rodar, a lista passa a fechada e o item some. Observar no passo de rede lenta do S32.
- Menu aberto fecha quando o foco vai para outro elemento; um toque em área não focável, em navegador que não foca botões ao toque, pode não fechá-lo. O AC14 não pede fechar por toque fora.
- Ao mudar a largura de computador para celular (ou o contrário) com o foco em um item ou no botão que passa a ficar escondido, o foco pode se perder. Observar no S34.
- `.claude/agent-memory/beltcrew-tech-lead/` continua não rastreado; conferir antes de um commit.
- Diferenças visuais em relação ao mockup (ponto de parada 6, em `tasks.md`) aguardam o OK do usuário.

### Roteiros manuais (usuário): ⏳ pendentes

Usar o `preview` já aberto em `http://localhost:4173` (build do C9). Registrar navegador e versão. Se o servidor tiver sido encerrado, iniciar outro pede nova aprovação. Largura de celular emulada é evidência **simulada**.

**S20: sem JavaScript**

▶️ 1. Nas ferramentas do navegador, desativar o JavaScript e recarregar `/`.
   - a. Esperado: tema escuro; header com marca e os 5 itens visíveis; nenhum botão de menu ou de tema; footer com os dois textos.
⏳ 2. No modo responsivo, em 320 e 360px, repetir em `/`, nas 3 rotas `/apps/.../` (com barra final) e em `/nao-existe`.
   - a. Esperado: navegação abaixo da marca, 5 itens visíveis, sem rolagem horizontal; conteúdo principal presente.
⏳ 3. Em 360px, com a janela baixa o bastante para haver rolagem, tocar em cada item.
   - a. Esperado: leva à seção na Home e o título não fica escondido sob o header.
⏳ 4. Reativar o JavaScript.

**S25: só teclado**

▶️ 1. Em largura de computador, recarregar `/` e usar só `Tab`, `Shift+Tab`, `Enter`, espaço e `Esc`.
   - a. Esperado: "Pular para o conteúdo" primeiro, depois marca e 5 itens, sempre com foco visível; `Enter` no primeiro leva ao conteúdo.
⏳ 2. Em 360px, recarregar; `Tab` até o botão de menu.
   - a. Esperado: ordem pular, marca, botão; com o menu fechado nenhum item recebe foco.
⏳ 3. Abrir com `Enter`, fechar com espaço; abrir, avançar até "Apps" e apertar `Esc`.
   - a. Esperado: menu fecha e o foco visível volta ao botão.
⏳ 4. Abrir e escolher "Trajetória" com `Enter`; apertar `Tab`.
   - a. Esperado: menu fecha, a página vai à seção e o foco segue a partir dela. Anotar se o contorno em volta da seção incomoda.
⏳ 5. Em `/nao-existe`, percorrer header, botão da página e footer.
   - a. Esperado: foco sempre visível. Com o menu aberto, ao sair dele pelo `Tab` ele fecha sem encobrir o elemento focado.
⏳ 6. Repetir no tema claro quando a T8 existir (T9).

**S32: script bloqueado, ausente ou lento**

▶️ 1. Com JavaScript ativado, bloquear a requisição `/assets/index-*.js` nas ferramentas do navegador, ir a 360px e recarregar `/`.
   - a. Esperado: 5 itens visíveis e utilizáveis, nenhum botão de menu; conteúdo presente.
⏳ 2. Tocar nos itens e abrir uma rota de app.
   - a. Esperado: navegação funciona.
⏳ 3. Remover o bloqueio, limitar a rede (por exemplo "3G lenta"), desativar o cache e recarregar; tocar ou focar um item antes de o script chegar.
   - a. Esperado: antes do script, navegação visível; depois, aparece o botão e ele abre o menu. Anotar o salto do conteúdo e perda de foco.
⏳ 4. Desfazer o bloqueio e o limite de rede. Repetir com tema claro salvo quando a T8 existir (T9).

**S34: limites do menu e do header fixo**

▶️ 1. No modo responsivo, em 760px, abrir o menu e mudar para 761px; voltar a 760px.
   - a. Esperado: em 761px os 5 itens ficam em linha, sem botão; de volta a 760px o menu está fechado.
⏳ 2. Em 360px, de uma rota de app, abrir o menu, escolher "Contato" e usar o botão Voltar e depois Avançar.
   - a. Esperado: menu fechado nas duas páginas e botão funcionando.
⏳ 3. Repetir o passo 2 partindo da Home (item e depois Voltar).
   - a. Esperado: o mesmo.
⏳ 4. Tela baixa: 740 x 320px (celular deitado). Abrir o menu e rolar a lista.
   - a. Esperado: todos os 5 itens alcançáveis.
⏳ 5. Em 320, 360, 760 e 1280px, com a janela baixa, escolher cada item.
   - a. Esperado: título da seção visível abaixo do header, nunca escondido.

**Complemento do C11 (T6 e T7):** console sem erros ao recarregar cada rota (S18), roteiro da T6 acima e favicon "LT" visível na aba.

### Falhas

Nenhuma.

## T8: Tema claro e escuro, e roteiro consolidado da T9 (2026-12-05)

**Veredito: T8 aprovada pelo QA na parte automatizada (simulada) e no artefato; nenhuma falha encontrada.** Nada do comportamento em navegador foi observado: o C11 não tem resultado.

**Ambiente:** branch `feat/b1-base`, `HEAD` `2893aab`, T8 sem commit; `origin/main` (referência local, sem `fetch`) em `bc65ab0`; Node v24.20.0; Linux 7.0.0-44-generic.

**Atividade concorrente durante a verificação (não feita pelo QA):**
- o `preview` em `127.0.0.1:4173` estava escutando no início; às 22:26 não havia mais processo nem porta, e o `curl` falhou ao conectar. O QA não iniciou nem encerrou servidor. Nenhuma resposta HTTP do `preview` foi verificada;
- `AGENTS.md` ganhou uma linha em "Project decisions" às 22:25:56, depois do `validate` do QA (o QA seguiu as restrições da própria tarefa);
- havia um `vitest run` de outro processo às 22:26.

### `npm run validate` executado pelo QA: saída real (sem os códigos de cor)

```
> typecheck
> tsc --noEmit

> lint
> biome ci .
Checked 90 files in 17ms. No fixes applied.

> test
> vitest run
 RUN  v5.1.2
 Test Files  18 passed (18)
      Tests  624 passed (624)
   Start at  22:25:29
   Duration  4.58s
EXIT 0
```

Hash de `git status --porcelain --untracked-files=all` (`7d17baa5…`) e do conteúdo dos arquivos fora de `node_modules/` e `.git/` (`ee284545…`) iguais antes e depois. `git diff --check` sem saída.

### Build real (C9)

Executado pelo Conductor com aprovação do usuário em 2026-12-05 (relato: saída 0, `check-dist` verde). A saída bruta não foi vista pelo QA. Conferido pelo QA só por leitura de `dist/` (22:22:55):
- nenhum arquivo de `src/`, `scripts/`, `public/`, `index.html` ou `vite.config.ts` mais novo que o build;
- nos 5 HTML o script do tema vem antes da folha de estilo (posição em bytes 568 contra 1186 a 1263) e não há `<button`;
- `app-ads.txt` idêntico ao de `origin/main` (`cmp`);
- CSS gerado: as regras de `_toDark` e `_toLight` presentes e a classe base do ícone não define `display`;
- nenhum `url()` externo no CSS; os únicos `href`/`src` com `http` no HTML são os 4 canônicos do próprio site;
- as capturas novas em `design/apps/` não aparecem em `dist/` e não são usadas pelo B1.

### Cenários

| ID | Situação | Meio | Evidência |
| --- | --- | --- | --- |
| S21 | ✅ coberto, **simulado**; ordem no HTML gerado ✅ (leitura do artefato real) | automatizado (`src/theme/theme.test.tsx`, jsdom) e leitura do `dist/` | script do modelo executado como escrito; sem nada salvo, escuro com o sistema em claro ou não, sem consultar `prefers-color-scheme`; com `light` salvo, claro antes do script do site; script sem atributos, antes de folha de estilo; mesma chave `lt-theme`; cores do `theme-color` iguais a `--color-surface`. A ordem no artefato não é regra do `check-dist`: só a conferência manual acima |
| S22 | ✅ lógica coberta, **simulada**; persistência real ⏳ (S23) | automatizado | 5 rotas por clique; Enter e espaço mantendo o foco; atributo, `theme-color`, nome e chave coerentes; várias trocas; nova página e recarga imitadas por desmontar e montar; `pageshow` persistido nos dois sentidos, com valor inválido e leitura falhando; ouvinte removido ao desmontar. `color-scheme` e troca de ícone: só leitura do CSS |
| S24 | ✅ coberto, **simulado** (mocks); "cheio" só simulado; bloqueio real ⏳ (S37) | automatizado | acesso, leitura e escrita (`SecurityError` e `QuotaExceededError`) lançando; valores `""`, `LIGHT`, `" light"`, `blue`, `null`: abre escuro e alterna nos dois sentidos |
| S28 (extensão) | ✅ **simulado** | automatizado (`navigation.test.tsx`) | dicionário marcado nas 5 rotas com os dois estados do botão |
| S30 (extensão) | ✅ **simulado** | automatizado | sem preferência salva, escuro. Troca sobre o site publicado: M1 |
| S33 (extensão) | ✅ **simulado** | automatizado (`hydration.test.tsx`) | tema claro salvo, 5 rotas e `404` em outros endereços: sem erro recuperável nem `console.error`, mesmo `h1`, botão "Ativar tema escuro" após hidratar. No build real: S18 |
| S35 | ✅ coberto | automatizado (`validate`) | casos negativos continuam na suíte de 624 testes |
| S6, S8, S10, S12, S13, S18, S19, S20, S23, S25, S26, S27 (parte manual), S32, S34, S36 a S40 | ⏳ pendentes | manual (usuário) | roteiro abaixo; nenhum resultado informado |
| S1 (final), S29, S31 (final) | ⏳ pendentes na T9 | real | S1 deve registrar o commit com a T8; S3 não cobre a T8 enquanto não houver push |

Testes ajustados (diff lido): ordem de foco no computador passou de 7 para 8 paradas (a última é o tema); no celular, menu e depois tema; "nenhum botão no computador" virou "só o botão de tema"; caso novo: o menu fecha quando o `Tab` passa do último item ao botão de tema. A intenção anterior foi preservada.

### Observações (não reprovam)

- Por leitura de `src/theme/theme.ts`, **não testado**: se a escrita falhar (cota cheia) com um valor antigo salvo, a página restaurada do cache de voltar/avançar relê o valor antigo e troca o tema que o visitante deixou na tela. Caso de borda de S24.
- Contraste calculado pelo QA a partir dos tokens: a borda de ponteiro `--color-accent`, agora visível também no botão de tema e no de menu, dá **2,85:1** sobre o fundo do botão e **3,00:1** sobre o fundo da página no claro (5,42:1 no escuro, sobre o fundo do botão). Julgar no S36 se o sinal é perceptível.
- Selo e cartão não aparecem em nenhuma página do B1: o S10 não os cobre no `preview` (só S9, simulado).
- No computador, o botão aparece após a hidratação e desloca a navegação (cerca de 52px, estimativa do Developer, não medida): observar no S23 e medir no S29.
- Guia de publicação: as melhorias pedidas na revisão da T3 (outros conflitos no passo 5, PR para `redesign` na S3, nome `licenses`) não constam no texto lido hoje, e a "Situação" é de 2026-12-04. Considerar no S8.

### Falhas

Nenhuma.

### Roteiro consolidado do usuário (T9): S6, S8, S10, S12, S13, S18 a S20, S23, S25 a S27, S32, S34, S36 a S40

Agrupado para mexer pouco na configuração. Em cada passo, responder "ok" ou descrever o que viu, com print quando houver dúvida. Endereço: `http://localhost:4173`. Fazer sobre o **build final** (depois do último C9); se o `preview` não responder, iniciar outro pede aprovação (C11). Evidência com emulação, bloqueio ou preferência forçada é **simulada**; aparelho real, Safari/iOS e Android ficam para o M1.

▶️ 0. Preparação
   - a. Chrome ou Chromium, janela anônima sem extensões. Anotar navegador, versão e sistema.
   - b. Abrir as ferramentas (F12), abas Console e Rede; marcar "Preservar registro" e "Desativar cache".
   - c. Abrir `http://localhost:4173/`. Esperado: a página carrega; sem nada salvo, tema **escuro** (se não for anônima: Aplicativo > Armazenamento local > apagar `lt-theme`).

⏳ 1. Computador, tema escuro (largura de 1280px ou mais)
   - a. S6: abrir `/`, `/apps/com-deus/`, `/apps/movimentos-de-amor/`, `/apps/glicemia-facil/` e `/nao-existe`. Esperado: na aba Rede, todos os pedidos vão a `localhost:4173`; nada de Tailwind, Google Fonts ou outro terceiro; fontes vêm de `/assets/`. Em Elementos > Calculado > "Fontes renderizadas": título em Playfair, texto em Poppins, marca e rodapé em Red Hat Mono (não Georgia ou fonte do sistema).
   - b. S18: na Home, janela mais baixa para haver rolagem; clicar nos 5 itens e na marca; abrir uma rota de app e clicar em "Trajetória". Esperado: header fixo; título da seção logo abaixo dele; de outra página, vai à Home na seção; rodapé com "LT / engenharia · Santa Catarina, Brasil" e "© <ano atual> Lucian Tavares"; favicon "LT" na aba; console sem erros, inclusive de hidratação (o aviso do status 404 em `/nao-existe` é esperado).
   - c. S19: digitar cada endereço de app e apertar F5; abrir `/nao-existe` e `/a/b/c`. Esperado: a mesma página da navegação; endereço inexistente mostra "Página não encontrada" com estilos, mesmo header e rodapé, e o botão volta à Home.
   - d. S19: abrir `/apps/com-deus` **sem** a barra final. Anotar o que aparece (pela leitura do código, o `preview` deve mostrar "Página não encontrada"; o GitHub Pages será conferido no M1).
   - e. S39: ler todas as rotas e o título de cada aba. Esperado: nenhum dado fictício do mockup nem afirmação não confirmada. Confirmar também os nomes ouvidos só por leitor de tela: "Pular para o conteúdo", "Navegação principal", "Menu", "Ativar tema claro", "Ativar tema escuro".
   - f. S10: comparar com o mockup em `design/` (cores, três fontes, espaçamentos, cantos, transições). Esperado: sem diferença além do ADR 004 e das já aceitas (menu e posição do botão de tema).
   - g. S36 (escuro): com o seletor de cor das ferramentas (ele mostra o contraste), forçar `:hover` e `:focus-visible` em marca, itens, botão de tema, botão da `404` e "Pular para o conteúdo". Esperado: texto com 4,5:1 ou mais (3:1 se grande); contorno de foco com 3:1 ou mais; mudança sob o ponteiro perceptível.
   - h. S25 (escuro): recarregar `/` e usar só `Tab`, `Shift+Tab`, `Enter`, espaço. Esperado: "Pular para o conteúdo", marca, 5 itens, botão de tema, nessa ordem, sempre com foco visível; `Enter` no primeiro leva ao conteúdo. Repetir em `/nao-existe` até o botão da página.

⏳ 2. Computador, tema claro
   - a. Clicar no botão de tema (sol). Esperado: página clara na hora; ícone vira lua; campos e barra de rolagem claros.
   - b. S10 (claro): percorrer as rotas. Esperado: fiel ao design, nada ilegível ou que continue escuro.
   - c. S36 (claro): repetir o 1.g. Anotar em especial a borda do botão de tema sob o ponteiro (cálculo do QA: 2,85:1 a 3,00:1): dá para perceber?
   - d. S25 (claro): repetir o 1.h; acionar o botão de tema com `Enter` e com espaço. Esperado: alterna, o foco fica no botão. Terminar no claro.
   - e. S23: navegar pelos itens e rotas, recarregar, usar Voltar e Avançar, fechar a aba e reabrir (na mesma janela anônima, mantendo outra aba aberta). Esperado: sempre claro.
   - f. S23: em `/apps/com-deus/`, mudar para escuro e usar Voltar. Esperado: a página anterior aparece escura. Voltar ao claro.

⏳ 3. Modo responsivo (Ctrl+Shift+M), cache ainda desativado
   - a. S12: em 320, 360, 760, 761 e 1280px, nos dois temas, Home, uma rota de app e `/nao-existe`. Esperado: sem rolagem horizontal nem sobreposição; até 760px uma coluna, marca com botão de menu e botão de tema (tema à direita); em 761px os 5 itens em linha, sem botão de menu; em 1280px conteúdo com no máximo 1120px, centralizado, e espaço no header para um futuro seletor.
   - b. S18 (celular emulado), 360px: abrir o menu, escolher cada item, usar o botão de tema, abrir uma rota de app e `/nao-existe`. Esperado: menu fecha ao escolher; título visível abaixo do header; tema alterna; console sem erros.
   - c. S34: em 760px abrir o menu, mudar para 761px e voltar. Esperado: em 761px itens em linha; em 760px menu fechado.
   - d. S34: em 360px, de uma rota de app, abrir o menu, escolher "Contato", usar Voltar e Avançar; repetir partindo da Home. Esperado: menu fechado e botão funcionando.
   - e. S34: em 740 x 320px, abrir o menu e rolar a lista. Esperado: os 5 itens alcançáveis.
   - f. S34: em 320, 360, 760 e 1280px, com altura baixa, escolher cada item. Esperado: título nunca escondido sob o header.
   - g. S25 (celular), 360px, só teclado, nos dois temas. Esperado: ordem pular, marca, menu, tema; menu fechado não dá foco a itens; `Enter` e espaço abrem e fecham; `Esc` fecha e devolve o foco ao botão; escolher "Trajetória" com `Enter` leva o foco à seção (anotar se o contorno em volta dela incomoda); passar do último item para o botão de tema fecha o menu.

⏳ 4. Rede lenta e bloqueios (360px, tema claro salvo, cache desativado)
   - a. S23: Rede > limitar para "3G lenta"; na aba Desempenho, marcar "Capturas de tela" e gravar o recarregamento (ou gravar a tela). Recarregar `/`, navegar para um app, voltar e avançar. Esperado: **nenhum quadro escuro** em momento algum. Um print isolado não basta.
   - b. S32 (lento): ainda em 3G lenta, recarregar e usar um item antes de o script chegar. Esperado: antes do script, tema claro, 5 itens visíveis e utilizáveis, sem botões; depois aparecem menu e tema e ambos funcionam. Anotar salto do conteúdo ou perda de foco.
   - c. S32 (bloqueado): tirar o limite; em "Bloqueio de solicitações" bloquear `*index-*.js` e recarregar. Esperado: tema claro, 5 itens utilizáveis, nenhum botão de menu ou de tema, conteúdo presente; abrir uma rota de app funciona.
   - d. S13: remover esse bloqueio; bloquear `*.woff*` e recarregar, nos dois temas, em 360 e 1280px. Esperado: texto aparece em fonte de reserva, legível, sem corte nem sobreposição.
   - e. S13 (lento): remover o bloqueio, voltar a "3G lenta" e recarregar. Esperado: texto legível antes de as fontes chegarem.
   - f. **Desfazer:** remover todos os bloqueios, rede sem limite.

⏳ 5. Sem JavaScript (tema claro ainda salvo)
   - a. S20: desativar o JavaScript (Ctrl+Shift+P > "Disable JavaScript"); abrir as 5 rotas e `/nao-existe` em 1280, 360 e 320px. Esperado: tema **escuro**; marca e 5 itens visíveis (abaixo da marca no celular); nenhum botão de menu ou de tema; conteúdo e rodapé presentes; sem rolagem horizontal.
   - b. Em 360px com altura baixa, tocar em cada item. Esperado: leva à seção, título não escondido.
   - c. **Desfazer:** reativar o JavaScript e sair do modo responsivo.

⏳ 6. Movimento, zoom, fonte grande e leitor de tela
   - a. S27: ferramentas > Renderização > emular `prefers-reduced-motion: reduce` (ou ativar no sistema). Clicar nos itens; passar o ponteiro no botão da `404`. Esperado: salto imediato, sem rolagem suave, transição ou subida do botão. Desligar e conferir que a rolagem suave volta. **Desfazer.**
   - b. S26 (zoom): 200% (Ctrl e +) em janela de 1280px, nas rotas, nos dois temas. Esperado: nada cortado ou perdido; menu e tema utilizáveis.
   - c. S26 (leitor): ligar o Orca (Super+Alt+S), anotar versão. Percorrer marcos e títulos; abrir e fechar o menu (em 360px); acionar o tema. Esperado: anuncia cabeçalho, navegação "Navegação principal", conteúdo principal, rodapé; botão "Menu" com recolhido/expandido; botão "Ativar tema claro/escuro", com o nome mudando. Sem leitor disponível, responder "pendente". **Desligar.**
   - d. S40: anotar o tamanho atual; em Configurações > Aparência > Personalizar fontes, usar 32 (200%) e zoom 100%; ver 360 e 1280px, nos dois temas, e abrir o menu. Esperado: nenhum texto cortado ou sobreposto; botões na tela (a marca pode quebrar); título de âncora ainda visível.
   - e. S40: no inspetor, alongar um rótulo (por exemplo "Open Source e contribuições") e acrescentar o texto "PT / EN" ao lado do botão de tema. Esperado: o header quebra ou se acomoda sem cortar nem sobrepor.
   - f. **Desfazer:** voltar a fonte ao tamanho anotado, zoom 100%, recarregar.

⏳ 7. Armazenamento bloqueado
   - a. S37: em Configurações > Privacidade e segurança > Configurações do site > dados do site no dispositivo, adicionar `http://localhost:4173` à lista de não permitidos (anotar o nome exato da opção na sua versão). Recarregar com o console aberto.
   - b. Confirmar o bloqueio digitando `localStorage` no console. Esperado: erro de acesso.
   - c. Recarregar e alternar o tema várias vezes. Esperado: abre escuro; o botão alterna durante a visita; nenhum erro no console vindo do site (o erro do passo b não conta); ao recarregar, escuro de novo.
   - d. **Desfazer:** remover o endereço da lista.

⏳ 8. Segundo motor: Firefox atual (anotar versão), janela sem extensões
   - a. S38 (percurso do S18): repetir 1.b e 3.b, com console aberto. Esperado: o mesmo, sem erros.
   - b. S38 (percurso do S23): repetir 2.a, 2.e, 2.f e 4.a (rede lenta nas ferramentas do Firefox). Esperado: escolha mantida, sem piscar.
   - c. **Desfazer:** rede sem limite.

⏳ 9. Guia de publicação e volta
   - a. S8: ler `docs/publicacao-e-rollback.md`. Esperado: você entende a ordem do M1, quem faz cada passo, como voltar atrás e como saber se está saudável; está claro que o rollback **não foi exercitado**. Responder "aceito" ou o que falta.

⏳ 10. Encerramento
   - a. Conferir que todas as configurações dos passos 4 a 8 foram desfeitas e enviar as respostas e prints.
   - b. O encerramento do `preview` é feito pelo assistente, com aprovação.
