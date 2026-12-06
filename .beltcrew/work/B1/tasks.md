# B1 — Tarefas

Bloco aprovado pelo usuário em 2026-12-04, como escrito em `block.md`. Referências: `story.md` (AC1 a AC30), `decisions.md`, ADRs 001 a 004. Os cenários (S1 a S40), seus meios de prova e os comandos (C1 a C12) estão em `block.md`.

## Regras para todas as tarefas

- **Comandos C1 a C12:** o Developer não fala com o usuário e **não os executa por conta própria**. O Conductor pede a aprovação de cada execução, no momento, e entrega o resultado ao Developer. Repetir, alterar ou trocar um comando pede novo OK.
- **Comando não previsto na tarefa** (inclusive apagar arquivo, baixar algo ou usar `biome --write`): o Developer não executa; devolve a tarefa com o comando exato, o objetivo e os efeitos.
- **Validação sem aprovação:** `npm run test`, `npm run typecheck`, `npm run lint` e `npm run validate`, depois que a T1 os registrar no `AGENTS.md`. Usar exatamente esses comandos. Nenhum teste roda build real nem grava em `dist/` ou `.ssr/`; testes usam apenas pastas temporárias.
- **Git:** tudo é feito em `feat/b1-base`. Nada vai para `main`. Commit, push, PR e merge são do usuário (ou pedidos por ele).
- **Evidência:** cada cenário é informado como coberto, pendente ou com falha, com o meio e a prova. Evidência em jsdom ou emulação é declarada **simulada**. Roteiros manuais ficam pendentes até a T9, salvo indicação.
- Código e comentários em inglês; textos do site em PT-BR, só no conteúdo por idioma. Sem dado fictício do mockup, afirmação não confirmada, `href="#"` ou vazio.
- Testes de tarefas anteriores continuam passando. Pontos de parada do `block.md` valem em todas as tarefas.

## Ordem e paralelismo

| Tarefa | Entrega | Depende de | Pode rodar em paralelo com | Comandos antes | Comandos durante | Comandos depois |
| --- | --- | --- | --- | --- | --- | --- |
| T1 Fundação e validação | B1.1 | aprovação do bloco | nenhuma | C1, C2, C5, C6, C7 | nenhum | nenhum |
| T2 Rotas, pré-renderização e artefato | B1.1 | T1 | nenhuma | C3, C4 | nenhum | C9 |
| T3 CI, publicação preparada e guia | B1.5 | T2 | T4 a T8 | nenhum | nenhum | nenhum (commit e push do usuário para S3) |
| T4 Tokens, fontes e base visual | B1.2 | T2 | T3 | nenhum | nenhum | C9 e C11 (opcionais) |
| T5 Componentes e ícones | B1.2 | T4 | T3 | nenhum | possível comando novo (ícones) | nenhum |
| T6 Estrutura navegável | B1.3 | T5 | T3 | nenhum | C10 (opcional) | C9, C11 |
| T7 Menu do celular | B1.3 | T6 | T3 | nenhum | C10 (opcional) | C9, C11 |
| T8 Tema claro e escuro | B1.4 | T7 | T3 | nenhum | C10 (opcional) | C9, C11 |
| T9 Prova final | B1.5 | T3, T8 | nenhuma | C7, C8, C9, C11 | C12 (ou DevTools pelo usuário) | encerrar o `preview` |

Só a T3 roda em paralelo, com qualquer uma de T4 a T8, porque não toca os mesmos arquivos. As duas dividem a mesma cópia de trabalho: uma falha de validação vinda de arquivo da outra tarefa é informada, não corrigida. T4 a T8 são sequenciais (conteúdo, estilos e header em comum).

---

### Tarefa T1: Fundação do projeto e validação

**Objetivo:** em `feat/b1-base`, existe um projeto Vite + React + TypeScript com as versões exatas dos ADRs, um componente mínimo testado, e `npm run validate` passa e está registrado no projeto.
**Área:** `package.json`, `package-lock.json`, configurações de TypeScript, Vite, Vitest e Biome, `.gitignore`, `.nvmrc`, `src/` mínimo, `.beltcrew/config.json`, `AGENTS.md` (seções 2 e 3)  ·  **Depende de:** aprovação do bloco
**Cenários cobertos:** S2; S31 (versões e auditoria iniciais; repetido na T9)
**O que verificar:**
- só as dependências dos ADRs 001 e 004, em versões exatas; `engines` e `.nvmrc` conforme o ADR 001; lockfile presente;
- scripts `dev`, `build`, `preview`, `test`, `typecheck`, `lint` e `validate` com o papel definido no ADR 001 (`build` completo é provado na T2); `lint` não altera arquivos; Biome ignora `design/`, `.beltcrew/`, `dist/` e `.ssr/`;
- `.gitignore` cobre dependências e saídas geradas, sem esconder `design/`, `docs/` ou `.beltcrew/`;
- `config.json` e `AGENTS.md` atualizados exatamente como em "Atualização de configuração" do `block.md` (o apontamento do guia fica na T3);
- `npm run validate` passa e `git status` mostra o mesmo antes e depois dele.

**Comandos:**
- **Antes (Conductor), nesta ordem:** C1, C2, C5, C6, C7. C5 cria o `package.json`, que o Developer completa. Falha de instalação ou vulnerabilidade alta ou crítica no C7 é ponto de parada.
- **Durante:** nenhum C. `npm run validate` fica liberado assim que registrado.
- **Depois:** nenhum.

**Definition of Done:**
- [x] testes direcionados passando
- [x] cenários acima com evidência (versões, saída do `validate` e do `npm audit`)
- [x] nota de volta atrás, quando relevante
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-04
**Evidência:** (Developer, 2026-12-04, branch `feat/b1-base`, nada commitado; Node v24.20.0, npm 11.19.0)
- S2 coberto (automatizado): `npm run validate` com saída 0: `tsc --noEmit` sem erros; `biome ci .` "Checked 16 files in 21ms. No fixes applied."; `vitest run` 1 arquivo e 2 testes passando. Hash de `git status --porcelain --untracked-files=all` igual antes e depois (`3b173059…`). A primeira execução falhou no lint (arquivos de gestão, `.claude/`, Markdown e o `index.html` atual); corrigido em `biome.json`.
- S31 inicial: dependências diretas do `package.json` exatas e iguais às dos ADRs 001 e 004; versões instaladas conferidas em `node_modules`; as URLs `resolved` do lockfile são todas de `registry.npmjs.org`. `npm audit` (C7, executado pelo Conductor): 0 vulnerabilidades.
- `.gitignore`: `git check-ignore` confirma `node_modules/`, `dist/` e `.ssr/` ignorados; `design/`, `docs/`, `.beltcrew/`, lockfile e `.nvmrc` não ignorados.
- Pendente: `build` não executado e ainda falharia (`entry-server.tsx` e os scripts são da T2); `dev` e `preview` não executados.
- Para a T2: `biome.json` exclui temporariamente `index.html` (o site atual tem erros de lint); remover a exclusão quando ele virar o modelo do Vite. `appType` do Vite também fica para a T2.
- Além do ADR 001: Biome também ignora `.claude/` e não analisa Markdown.
- Volta atrás: nada publicado; desfazer é descartar as mudanças da branch (apagar arquivos pede aprovação). Sem impacto para usuários.
**Revisão (Tech Lead, 2026-12-04):** aprovada. `npm run validate` repetido com saída 0 (16 arquivos no lint, 2 testes); `git status` com o mesmo hash depois e sem `dist/` ou `.ssr/`. Dependências exatas e iguais em `package.json`, raiz do lockfile e `node_modules`; as entradas do lockfile têm `integrity`, e as URLs `resolved` são do registro do npm; só `fsevents` (opcional, macOS) declara script de instalação. `npm audit` não foi repetido (evidência do C7). As exclusões extras do Biome (`.claude/`, Markdown) são aceitas. A raiz do lockfile não registra `engines`: `npm install --package-lock-only` **não é necessário** (as dependências estão em sincronia; a prova do `npm ci` é o C8) e o próximo `npm install` aprovado atualiza o metadado.
**Devolvida porque:**

---

### Tarefa T2: Rotas, pré-renderização e proteção do artefato

**Objetivo:** o build gera as 5 saídas da tabela de rotas, com HTML legível, `<head>` por rota e `app-ads.txt` intacto, e falha quando o artefato viola uma proteção.
**Área:** `biome.json`, `vite.config.ts`, `index.html` (o atual vira o modelo do Vite; o original permanece em `main`), `src/routes.ts`, entradas de cliente e servidor, conteúdo mínimo em `src/content/`, `scripts/prerender.ts`, `scripts/check-dist.ts`, `public/app-ads.txt`, `_config.yml` (removido)  ·  **Depende de:** T1
**Cenários cobertos:** S1 (build local; a cópia limpa é provada por S3 e T9), S4, S5, S33, S35; parte de S28 (título, descrição, canônico, `noindex`, escape, `lang`) e de S30 (título, descrição e `/app-ads.txt`)
**O que verificar:**
- tabela de rotas, pré-renderização, `data-route` e hidratação conforme o ADR 001; a `404` hidrata sem divergência em endereço qualquer;
- título, descrição e canônico vêm do conteúdo PT-BR (ADR 003); a Home mantém título e descrição de `main`; nada em `/en/` e nenhum endereço reservado;
- um caso negativo por regra do `check-dist` listada em S5, mais um artefato válido; falha de pré-renderização ou de verificação termina com código de saída diferente de zero;
- teste de `app-ads.txt` com o conteúdo esperado fixo (58 bytes, sem quebra de linha final); o `git diff` mostra o arquivo apenas movido;
- build real: encadeamento completo, 5 arquivos gerados com o que referenciam, `.ssr/` fora de `dist/`;
- herdado da T1: a exclusão temporária de `index.html` sai do `biome.json` (o modelo passa no `lint`) e o `appType` do Vite fica conforme o ADR 001.

**Comandos:**
- **Antes (Conductor):** C3 (os dois comandos), C4.
- **Durante:** nenhum.
- **Depois:** C9. A tarefa só vai para revisão concluída com a saída dele; se falhar, o Developer corrige e cada novo C9 pede OK.

**Definition of Done:**
- [x] testes direcionados passando
- [x] cenários acima com evidência (S33 declarado **simulado**; S1 com saída do build e versões)
- [x] nota de volta atrás e de saúde (nada publicado)
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-04
**Evidência:** (Developer, 2026-12-04, branch `feat/b1-base`, nada commitado; Node v24.20.0, npm 11.19.0; C3 e C4 executados pelo Conductor)
- Validação: `npm run validate` com saída 0: `tsc --noEmit` sem erros; `biome ci .` "Checked 39 files in 21ms. No fixes applied." (já com `index.html`, sem a exclusão temporária); `vitest run` "Test Files 8 passed (8), Tests 99 passed (99)". Hash de `git status --porcelain --untracked-files=all` igual antes e depois (`5941865a…`); sem `dist/` ou `.ssr/`.
- S4 coberto (automatizado): `src/app-ads.test.ts` (58 bytes, sem quebra de linha) e regra do `check-dist`; `git diff -M origin/main` mostra `rename app-ads.txt => public/app-ads.txt (100%)`. No `dist/` real: pendente (C9).
- S5 coberto (automatizado): `scripts/check-dist.test.ts`, artefato válido e casos negativos por regra, em pasta temporária.
- S33 coberto, **simulado** (jsdom): `src/hydration.test.tsx` hidrata as 5 rotas e a `404` em outros endereços, sem erro recuperável; um caso com HTML alterado prova que a divergência é detectada. Com tema claro salvo: pendente (T8). No build real: S18.
- S35 coberto (automatizado): `prerender.ts` e `check-dist.ts` saem com código 1 nos casos negativos; o script `build` encadeia os quatro passos com `&&` (revisão).
- S28 parcial (título, descrição, canônico, `noindex`, escape, `lang`, nada em `/en/`) e S30 parcial (título, descrição, `/app-ads.txt`): cobertos (automatizado).
- S1: **pendente**, depende do C9.
- Além do ADR 001: (a) no `preview` com `appType: 'mpa'`, o Vite 8.4.1 responde endereço inexistente com 404 vazio (lido no código instalado), então `scripts/preview-not-found.ts` serve a `404.html`; testado com requisição simulada, prova real no S19; (b) `build.assetsInlineLimit: 0` para o build não gerar base64 (ADR 004); (c) `scripts/jsdom.d.ts`, porque `@types/jsdom` não é pacote aprovado.
- Textos novos para conferência do usuário (S39): título "[nome do app] | Lucian Tavares" e descrição "Página do app [nome do app] no portfólio de Lucian Tavares." nas 3 rotas; "Página não encontrada", "A página procurada não foi encontrada.", "Voltar para a página inicial"; título da Home na tela "Lucian Tavares".
- `App.test.tsx` da T1 foi reescrito para a nova interface do `App`, mantendo os comportamentos (título no `main`, marcação exibida como texto).
- Volta atrás: nada publicado; o `index.html` original continua em `main` (nesta branch, `git restore index.html` recupera o anterior, com aprovação). Saúde: `validate` e C9 verdes, `origin/main` sem alteração.
- S1 coberto no build local (**real**; C9 executado pelo Conductor com aprovação, HEAD `bc65ab0` mais mudanças não commitadas, Node v24.20.0): `npm run build` com saída 0; Vite 8.4.1, cliente (`assets/index-Bl5-8alS.js`, 221,65 kB, gzip 69,44 kB) e SSR (`.ssr/entry-server.js`); "Pre-rendered 5 pages: index.html, apps/com-deus/index.html, apps/movimentos-de-amor/index.html, apps/glicemia-facil/index.html, 404.html"; "Artifact \"dist\" passed every check."; `dist/app-ads.txt` idêntico ao de `origin/main` (`cmp`). Cópia limpa: pendente (S3 e C8 na T9).
**Revisão (Tech Lead, 2026-12-04):** aprovada. `npm run validate` repetido com saída 0 (39 arquivos no lint, 8 arquivos e 99 testes); `git status` com o mesmo hash informado pelo Developer. `dist/` do C9 inspecionado só por leitura: 5 HTML com `<head>` próprio e conteúdo, um único JS de produção referenciado, nada além de `app-ads.txt` e `assets/`, `.ssr/` fora de `dist/` e ignorado pelo git; `cmp` do `app-ads.txt` repetido; `main` e `origin/main` em `bc65ab0`.
- Complementos aceitos, dentro dos ADRs: (a) `scripts/preview-not-found.ts`, confirmado na leitura do código do Vite 8.4.1 (com `mpa`, o `preview` termina em 404 vazio; o plugin atua só no `preview`); (b) `build.assetsInlineLimit: 0`; (c) `scripts/jsdom.d.ts`.
- **Desvio de processo (registrado):** o Developer executou `mkdir -p` sem aprovação (só criação de pastas; nenhuma pasta vazia restou em `src/`, `scripts/` ou `public/`; sem efeito no artefato). Contraria a seção 2 do `AGENTS.md` e as regras deste arquivo. Daqui em diante: criar arquivos com a ferramenta de escrita, que cria as pastas.
- Pendente: S39 (usuário confirma os textos novos listados acima); S19 no `preview` real, incluindo o endereço sem barra final (pela leitura do código, o `preview` responde "não encontrado"; o GitHub Pages deve redirecionar, a conferir no M1); S18; S3; S33 com tema claro salvo (T8).
- Observações, sem ação na T2: o JS é praticamente a base do React e fica para a medição do S29 (se o Lighthouse ficar abaixo de 90, é ponto de parada); não há favicon, o que pode gerar 404 no console durante S18 (avaliar na T6); a cópia de `app-ads.txt` em `.ssr/` é inofensiva.
- Registro (2026-12-04): `design/apps/` agora tem ícones dos 3 apps (pasta `comdeus`, diferente do identificador `com-deus`) e 5 capturas do Glicemia Fácil em baixa resolução (cerca de 267 x 823 px). Não muda o B1. Para o B3: conferir se a resolução atende ao ADR 004, faltam capturas de Com Deus e Movimentos de Amor, e os arquivos vão para `src/assets/apps/<AppId>/` convertidos. As frases de "ícones e prints ainda não adicionados" em `story.md`, `decisions.md` e `block.md` estão desatualizadas.
**Devolvida porque:**

---

### Tarefa T3: CI, publicação preparada e guia de publicação e volta

**Objetivo:** existem `ci.yml`, `deploy.yml` (não acionado) e um guia em PT-BR que permite publicar no M1 e voltar atrás.
**Área:** `.github/workflows/`, guia em `docs/`, `AGENTS.md` (seções 10 e 13)  ·  **Depende de:** T2
**Cenários cobertos:** S7 (revisão dos YAML como apoio), S8 (documento pronto para leitura), S3 (pendente até haver push)
**O que verificar:**
- gatilhos, passos, versões das ações, permissões mínimas, ambiente, `concurrency` e envio somente de `dist/` conforme o ADR 002; deploy só em `refs/heads/main`; `include-hidden-files` não habilitado;
- guia cobre a ordem do M1, o rollback e os sinais de saúde do ADR 002, deixa claro o que é do usuário ou pede aprovação e que o rollback **não foi exercitado**;
- `AGENTS.md` aponta o guia, sem outras mudanças;
- notas de release das ações lidas; o que não puder ser consultado é declarado como não verificado.

**Comandos:**
- **Antes e durante:** nenhum.
- **Depois:** nenhum C. S3 depende de o usuário fazer commit, push e abrir PR para `redesign` (a branch precisa existir no remoto). O Conductor confere S7 com consultas somente de leitura (Actions, `origin/main`, configuração do Pages).

**Definition of Done:**
- [x] `npm run validate` passando
- [x] cenários acima com evidência ou declarados pendentes
- [x] notas de release, volta atrás e saúde (o próprio guia)
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-04 (S3 e S7 cobertos depois do push; ver o fim da revisão)
**Evidência:** (Developer, 2026-12-04, branch `feat/b1-base`, nada commitado; nenhum build, instalação ou comando de git executado)
- Arquivos: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `docs/publicacao-e-rollback.md`, `AGENTS.md` (um apontamento na seção 10 e outro na 13).
- Validação: `npm run validate` com saída 0, na cópia de trabalho que já continha arquivos parciais da T4 (`src/styles/`): `tsc --noEmit` sem erros; `biome ci .` "Checked 45 files in 24ms. No fixes applied."; `vitest run` "Test Files 8 passed (8), Tests 99 passed (99)". Não há teste novo: a tarefa não muda código executado localmente. A sintaxe dos YAML foi conferida só por leitura (não validada por ferramenta).
- S7: **pendente**. Apoio por revisão dos YAML contra o ADR 002: gatilhos; `npm ci`, `validate`, `build`; envio só de `dist/`; `include-hidden-files` ausente (padrão `false`); deploy depende do build, só em `refs/heads/main`, ambiente `github-pages`, apenas `pages: write` e `id-token: write`; resto `contents: read`; `concurrency` `pages` sem cancelamento. Complemento: `persist-credentials: false` no checkout.
- S8: documento pronto para leitura; aceite do usuário **pendente**. Rollback **não exercitado**. O modelo do `deploy.yml` de passagem no guia nunca foi executado.
- S3: **pendente** (sem push; `redesign` ainda não existe no remoto).
- Notas de release das ações: lidas em 2026-12-04 por leitura resumida (WebFetch) das páginas de releases, READMEs e `action.yml`. Não verificado: runner mínimo do `checkout@v7` e a execução real das ações. O README do `setup-node` sugere desligar cache em fluxos privilegiados; o cache fica só no job de build (`contents: read`), como pede o ADR 002.
- Volta atrás e saúde: no guia. Nada publicado; para desfazer, descartar os arquivos novos (apagar pede aprovação) e as duas linhas do `AGENTS.md`.
**Revisão (Tech Lead, 2026-12-04):** aprovada. `npm run validate` na cópia de trabalho com T3 e T4: saída 0 (48 arquivos no lint, 10 arquivos e 351 testes). YAML revisados só por leitura contra o ADR 002, sem divergência; `persist-credentials: false` aceito. O diff do `AGENTS.md` na T3 são só os dois apontamentos (seções 10 e 13). Ordem do M1 e `docs/`: `main` exclui `docs/` pelo `_config.yml`; o `deploy.yml` de passagem copia só `index.html` e `app-ads.txt`, o merge do M1 (que remove o `_config.yml`) só vem depois de a origem ser Actions, que envia só `dist/`, e o `git revert -m 1` restaura o `_config.yml` antes de qualquer volta à origem por branch. Coberto. Tags `v7`/`v7.0.1`, `v7`/`v7.2.0`, `v5`/`v5.0.0` e `v5`/`v5.0.1` das quatro ações conferidas por `git ls-remote` (só leitura); `origin` sem `redesign`, `origin/main` em `bc65ab0`.
- S3 e S7: **pendentes** (sem push). S8: aceite do usuário pendente. Runner mínimo do `checkout@v7` segue não verificado (relevante só para runner próprio; os fluxos usam `ubuntu-latest`).
- Melhorias não bloqueantes no guia (aplicar na T9 ou antes do M1): no passo 5, e após correção urgente em `main`, dizer como resolver os outros conflitos prováveis, a favor de `redesign` (`index.html`, que na branch é o modelo do Vite, com o texto corrigido levado ao conteúdo; `_config.yml`, que continua removido); avisar na S3 que o PR é para `redesign`, não para a branch padrão.
- Depois do push (commit `0a748c0`, PR #2 para `redesign`), conferido pelo Tech Lead só por leitura (`gh`, `git ls-remote`) em 2026-12-04; substitui os "pendentes" acima:
  - S3 **coberto** (**real**, GitHub Actions): "CI #1" (execução 47465404633) com sucesso; Node v24.22.3; `npm ci` (0 vulnerabilidades), `npm run validate` (10 arquivos, 351 testes) e `npm run build` (5 páginas, "Artifact \"dist\" passed every check."). Prova também o S1 em cópia limpa nesse commit; a repetição final fica na T9.
  - S7 **coberto** no que cabe ao B1 (**real**): nenhuma execução de deploy (`deploy.yml` nem consta como fluxo no repositório remoto); `origin/main` em `bc65ab0`; Pages ainda `legacy`, `main` `/`; YAML revisados como apoio. O deploy em si só é provado no M1.
  - O PR #2 não contém a T5. Registro do S3 e do S7 no `qa-report.md` é do QA.
- Antes do M1, avisar no guia: não criar repositório com Pages chamado `licenses`, que disputaria o endereço `/licenses/` do site (hoje não existe nenhum).
**Devolvida porque:**

---

### Tarefa T4: Identidade visual (tokens, fontes e base)

**Objetivo:** as páginas pré-renderizadas usam os tokens dos dois temas, as três fontes auto-hospedadas, o contêiner de 1120px e o ponto de quebra de 760px.
**Área:** `src/styles/`, importação das fontes  ·  **Depende de:** T2
**Cenários cobertos:** S11, S27 (parte automatizada); preparo de S6, S10 e S13 (provados na T9)
**O que verificar:**
- `tokens.css` é a única fonte de cores, tipografia, espaços, raios e movimento, com nomes semânticos; diferenças de cor somente as da tabela do ADR 004 (outra é ponto de parada);
- escuro em `:root` e claro em `:root[data-theme="light"]`, com `color-scheme` coerente;
- teste lê os tokens e confere os pares declarados (4,5:1 e 3:1) nos dois temas, e falha com cor literal fora dos tokens;
- fontes, subconjuntos, `font-display: swap` e pilhas de reserva conforme o ADR 004; nenhum recurso externo;
- rolagem suave e animações só dentro de `prefers-reduced-motion: no-preference`.

**Comandos:**
- **Antes e durante:** nenhum (fontes já instaladas por C5).
- **Depois (opcional):** C9 e C11 para olhar cedo as fontes e o tema.

**Definition of Done:**
- [x] testes direcionados passando
- [x] cenários acima com evidência
- [x] notas de release e volta atrás, quando relevantes
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-04
**Evidência:** (Developer, 2026-12-04, branch `feat/b1-base`, nada commitado)
- Arquivos: `src/styles/tokens.css`, `base.css`, `index.ts` (fontes, tokens e base), `test-css.ts` (apoio dos testes), `tokens.test.ts`, `styles.test.ts`; uma linha em `src/entry-client.tsx` (`import './styles/index.ts'`). Sem dependência nova.
- Validação: `npm run validate` com saída 0: `tsc --noEmit` sem erros; `biome ci .` "Checked 48 files in 24ms. No fixes applied."; `vitest run` "Test Files 10 passed (10), Tests 351 passed (351)". Hash de `git status --porcelain --untracked-files=all` igual antes e depois (`0f3cbec3…`). Execuções anteriores falharam por formatação (lint) e, depois, em 2 testes da T2 que esperam `<main>` sem classe; corrigido nos estilos (o contêiner vale para `main` e `.container`; `App.tsx` não mudou).
- S11 coberto (automatizado): `tokens.test.ts` confere os pares de texto (4,5:1) e de indicadores (3:1) nos dois temas e reprova os pares do mockup; `styles.test.ts` reprova cor, tipografia, espaço, raio e duração literais fora de `tokens.css`, com casos negativos. Uso real dos pares: S29 e S36.
- S27 parcial (automatizado, leitura do CSS): rolagem suave e transições só em `prefers-reduced-motion: no-preference`, com casos negativos. Manual ou emulação: pendente (T9).
- S6, S10, S13 (preparo): famílias, `font-display: swap`, pilhas de reserva e arquivos locais conferidos no CSS dos pacotes (automatizado). Build real e navegador: pendentes (C9/C11 opcionais; prova na T9). S12 pendente (T9).
- Cores: os papéis do design system foram comparados por leitura com `tokens.css` nos dois temas, sem diferença; as únicas diferenças em relação ao mockup são as da tabela do ADR 004. Para a revisão: no escuro, `#D97745` também não atinge 4,5:1 em `surface-bright` e `surface-variant`; nessas superfícies vale `--color-accent-text-on-highest` (`#FFB694`, cor já da tabela). Cores dos apps como texto são declaradas até `surface-container-highest`.
- Fontes: Playfair e Red Hat Mono entram pelos CSS de eixo (todos os subconjuntos, separados por `unicode-range`); Poppins só latino.
- Release: nada publicado e nada muda para visitantes; no novo site, tema escuro, fontes próprias e base visual. O tema claro existe nos tokens, sem botão (T8); `theme-color` é da T8.
- Volta atrás: retirar o import em `src/entry-client.tsx` e a pasta `src/styles/` (apagar pede aprovação). Saúde: `validate` verde; no C9, `check-dist` verde com as fontes em `dist/assets/`.
- Build real (**real**; C9 executado pelo Conductor com aprovação, 2026-12-04): `npm run build` com saída 0; CSS 11,22 kB (gzip 2,55), JS 221,65 kB (gzip 69,44); Playfair `opsz` normal e itálica em todos os subconjuntos (latino 109,59 e 129,01 kB), Poppins latino 400/500/600 (woff2 e woff), Red Hat Mono latino e latino estendido; `dist/` com 1,1 MB; "Artifact \"dist\" passed every check.".
**Revisão (Tech Lead, 2026-12-04):** aprovada. `npm run validate` com saída 0 (48 arquivos no lint, 10 arquivos e 351 testes). Cores, escala tipográfica, espaços, raios e movimento comparados por leitura com o design system, sem diferença além da tabela do ADR 004. `dist/` do C9 conferido por leitura: as 5 páginas ligam a folha de estilos, nenhum endereço externo no CSS, `app-ads.txt` idêntico ao de `origin/main`. S11 coberto (automatizado); S27 parcial; S6, S10, S12, S13 pendentes (navegador; C11 não executado).
- ADR 004: a frase "nas demais superfícies `#D97745` passa" está incorreta no escuro: cerca de 3,7:1 em `surface-bright` e 3,0:1 em `surface-variant`; `#FFB694` dá cerca de 6,8:1 e 5,5:1. Hoje nenhum estilo usa texto de destaque nessas superfícies (sem efeito visível). Recomendada a correção do ADR, com ciência do usuário.
- Para T5 e T6 (não bloqueante): no claro, `--color-accent-text` e `--color-primary` são iguais, então o ponteiro sobre link não muda a cor (link precisa de outro sinal quando não for sublinhado; conferir no S36); `main` recebe o contêiner e o espaçamento globalmente, e faixas de largura total precisam ajustar isso sem quebrar o limite de 1120px.
**Devolvida porque:**

---

### Tarefa T5: Componentes e ícones

**Objetivo:** selo, botão, cartão, tipografia e ícones SVG tipados, extraídos do mockup, existem com papéis e nomes acessíveis corretos nas variações usadas.
**Área:** `src/components/` (os componentes base e `Icon`), aviso de licença  ·  **Depende de:** T4
**Cenários cobertos:** S9; extensão de S11 (sem cor literal); preparo de S10 (T9)
**O que verificar:**
- variações usadas demonstradas em teste ou em uso; botão e link com a semântica certa; ícone decorativo escondido de leitor de tela e botão só com ícone com nome acessível;
- nenhum texto fixo nos componentes;
- ícones Material Symbols em SVG, só os necessários (no mockup: `arrow_back`, `arrow_outward`, `favorite`, `info`, `light_mode`, `menu`, `menu_book`, `monitoring`, `picture_as_pdf`, `shop`; mais os de fechar e tema escuro, se usados), com aviso da licença Apache 2.0 e origem registrada;
- sem fonte de ícones, pacote novo, base64 ou importação de `design/`.

**Comandos:**
- **Antes e depois:** nenhum.
- **Durante:** o mockup usa fonte de ícones, não SVG, e a tabela C não prevê download. Se o Developer não conseguir obter os SVGs oficiais apenas com leitura, devolve a tarefa pedindo o comando; não desenha de memória um ícone apresentado como oficial.

**Definition of Done:**
- [x] testes direcionados passando
- [x] cenários acima com evidência (**simulada**)
- [x] notas de release e volta atrás, quando relevantes
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-04
**Evidência:** (Developer, 2026-12-04, branch `feat/b1-base`, nada commitado; nenhum build, instalação ou alteração de git)
- Arquivos: `src/components/` (`Badge`, `Button` com `IconButton`, `Card`, `Typography` com `Heading`, `Text` e `Label`, `Icon`, os `.module.css`, `icon-paths.ts`, `classes.ts`, `components.test.tsx`, `components.styles.test.ts`), `THIRD-PARTY-NOTICES.md`, dois tokens em `src/styles/tokens.css` (`--size-control`, `--offset-hover-lift`). Sem dependência nova e sem texto fixo.
- Validação: `npm run validate` com saída 0: `tsc --noEmit` sem erros; `biome ci .` "Checked 63 files in 31ms. No fixes applied."; `vitest run` "Test Files 12 passed (12), Tests 440 passed (440)". Hash de `git status --porcelain --untracked-files=all` igual antes e depois (`2b19c7c6…`).
- S9 coberto, **simulado** (jsdom): papéis, nomes acessíveis, link com endereço e botão sem ele, botão só de ícone nomeado pelo rótulo, ícones e ponto com `aria-hidden`, cartões estático, com ações e clicável, níveis de título. Variações demonstradas só em teste; o uso nas páginas começa na T6.
- S11 estendido (automatizado): os `.module.css` entram na auditoria de literais, movimento e recurso externo; teste próprio confere as classes de cada variação e que o ponteiro não troca a cor do texto de botão ou cartão-link (o `a:hover` global apagaria o rótulo do botão primário) e dá outro sinal (sublinhado ou borda). S10 e S36: pendentes (T9).
- Ícones: 12 Material Symbols Outlined (peso 400, sem preenchimento): os 10 do mockup, `close` (T7) e `dark_mode` (T8; o script do mockup o usa). Obtidos só por leitura (WebFetch) de `google/material-design-icons`, commit `10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7`. Os 12 conferem byte a byte: o identificador de blob git do SVG remontado é igual ao `sha` informado pela API do GitHub, e o teste fixa esses valores. A CDN `fonts.gstatic.com` serve `info` e `light_mode` com traçado escrito de outra forma; vale o do repositório.
- Acréscimo ao mockup, para revisão: o botão primário sublinha o rótulo sob o ponteiro (sinal que vale com "reduzir movimento"); a subida de 2px só sem essa preferência.
- Decisões do usuário (2026-12-04, em `decisions.md`): sublinhado do botão primário aprovado; texto completo da Apache 2.0 no projeto e no site.
- Licença: `public/licenses/apache-2.0.txt`, apontada por `THIRD-PARTY-NOTICES.md` e pelo comentário de `icon-paths.ts`. Cópia exata do `LICENSE` do repositório de origem no commit fixado: `git hash-object` = `sha` da API do GitHub (`7a4a3ea2…`, 11357 bytes); o texto foi transcrito da cópia local `/usr/share/common-licenses/Apache-2.0`, que sem a quebra de linha final tem esse mesmo blob. Testes novos: blob fixado, apontamentos, e `check-dist` aceita o artefato com o arquivo (**simulado**, pasta temporária).
- Validação após o acréscimo: `npm run validate` com saída 0: "Checked 63 files in 9ms. No fixes applied."; "Test Files 12 passed (12), Tests 442 passed (442)"; hash do `git status` igual antes e depois (`8d3938d7…`).
- Pendente (próximo build): cópia de `public/licenses/` para `dist/` com `check-dist` verde, e preservação do comentário `@license` no JS gerado (só após a T6 importar os componentes).
- Para T6 e B2: `Label` no tom `accent` e o `em` de `Heading` usam `--color-accent-text`; sobre `surface-container-highest`, `bright` ou `variant` é preciso `-on-highest` (nenhum componente pinta essas superfícies).
- Release: nada muda para visitantes (os componentes ainda não são importados pelas páginas). Volta atrás: descartar `src/components/`, o aviso e os dois tokens (apagar pede aprovação). Saúde: `validate` verde.
**Revisão (Tech Lead, 2026-12-04):** aprovada. `npm run validate` repetido com saída 0 (63 arquivos no lint, 12 arquivos e 442 testes); `git status` com o mesmo hash antes e depois. Conferido por leitura na API do GitHub, no commit fixado: os 12 `sha` dos SVG e o do `LICENSE` (`7a4a3ea2…`, 11357 bytes) iguais aos fixados no teste; o repositório de origem não tem arquivo `NOTICE` na raiz; os 10 ícones do mockup conferidos no HTML. A classe `default` de `Typography` funciona no mapeamento de CSS Modules do Vite instalado (lido no código; build real na T6). S9 coberto (**simulado**); S11 estendido (automatizado); S10 e S36 pendentes (T9). Acréscimos aceitos: sublinhado do botão principal (decisão do usuário), tokens `--size-control` e `--offset-hover-lift`.
- Pendente, a conferir no build (ver T6): `dist/licenses/apache-2.0.txt` e comentário `@license`. O teste novo do `check-dist` prova só que o arquivo é aceito; o `check-dist` não o exige.
- Fora do escopo da T5, para decisão do usuário: o site publica as fontes (OFL-1.1) sem o texto dessa licença no artefato; o aviso só cita os pacotes.
**Devolvida porque:**

---

### Tarefa T6: Estrutura navegável

**Objetivo:** header, footer, Home com as cinco seções só com título, 3 páginas de app só com o nome e "não encontrado" navegam entre si, com todo texto vindo do conteúdo PT-BR.
**Área:** `src/content/`, páginas, header, footer, layout, contexto de idioma  ·  **Depende de:** T5
**Cenários cobertos:** S14, S16, S17, S28, S30; preparo de S12, S19, S39 e S40 (T9)
**O que verificar:**
- AC12, AC13, AC15 a AC18 e AC28 a AC30; modelo de conteúdo do ADR 003, com o não confirmado ausente (sem texto provisório);
- 5 itens do header apontando para seções existentes, em todas as rotas; pular para o conteúdo e marcos de página;
- dicionário falso marcado falha se aparecer texto ou atributo de texto fora dele, inclusive na `404`;
- links de e-mail, LinkedIn e GitHub exatamente como no AC16, conferidos na fonte e em todo link renderizado, sem passar só por ausência; nenhum caminho legal ocupado;
- ano do footer corrigido no navegador com relógio controlado, sem erro de hidratação;
- header com lugar para o futuro seletor, sem exibi-lo; uma coluna até 760px; âncora não esconde o título sob o header fixo;
- `/#sobre`, `/#trajetoria` e `/#contato` presentes;
- herdado da T5: no C9, `dist/licenses/apache-2.0.txt` idêntico ao de `public/` (comparação só por leitura); se as páginas importarem ícones, o comentário `@license` permanece no JS gerado (se não importarem, passa para a T7; se sumir, corrigir dentro do escopo). Usar os componentes da T5, com texto só do conteúdo.

**Comandos:**
- **Antes:** nenhum.
- **Durante (opcional):** C10.
- **Depois:** C9 e C11, para confirmar o artefato real e a hidratação no navegador. Encerrar o servidor ao fim.

**Definition of Done:**
- [x] testes direcionados passando
- [x] cenários acima com evidência (S33 continua passando)
- [x] notas de release e volta atrás, quando relevantes
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-04 (conferência visual do C11 pelo usuário ainda sem resultado)
**Evidência:** (Developer, 2026-12-04, branch `feat/b1-base` sobre `ae696e5`, nada commitado; nenhum build, instalação, servidor ou alteração de git)
- Arquivos novos: `src/layout/` (`Layout`, `Header`, `Footer`, `.module.css`, `navigation.test.tsx`), `src/pages/` (`HomePage`, `AppPage`, `NotFoundPage`, `Pages.module.css`), `src/content/` (`context.ts`, `links.ts`, `sections.ts`, `links.test.ts`), `src/test/server-render.ts`, `src/styles/font-licences.test.ts`, `public/licenses/ofl-1.1-{playfair,poppins,red-hat-mono}.txt`. Alterados: `App`, `page`, `mount`, `entry-server`, `content/{types,apps,pt-BR/site}`, `styles/{tokens,base}.css`, `scripts/{prerender,check-dist}.ts`, `vite.config.ts`, `THIRD-PARTY-NOTICES.md` e testes. Sem dependência nova.
- Validação: `npm run validate` com saída 0: `tsc --noEmit` sem erros; `biome ci .` "Checked 80 files in 15ms. No fixes applied."; `vitest run` "Test Files 15 passed (15), Tests 521 passed (521)". Hash de `git status --porcelain --untracked-files=all` igual antes e depois (`3d715ab1…`). Execuções anteriores falharam por formatação (1 arquivo) e por um artefato dos testes (renderizadores de servidor e de navegador no mesmo contexto de idioma; resolvido em `src/test/server-render.ts`).
- S14 coberto, **simulado** (jsdom, sobre o HTML pré-renderizado das 5 saídas): marca para `/`, 5 itens `/#…`, alvos existentes na Home, sem seletor e sem botão. Marcos, um `h1`, pular para o conteúdo e ordem de foco também (preparo de S25).
- S16 coberto, **simulado** (relógio controlado): virada de ano, ano anterior no visitante, anos depois e mesmo ano, sem erro recuperável nem `console.error`; um caso sem `data-year` prova que a divergência é detectada.
- S17 coberto (automatizado): fonte única `links.ts` com os valores do AC16; regra sobre todo link das 5 saídas, com casos negativos (o esqueleto não renderiza e-mail nem perfis). `check-dist` passou a reprovar também endereço terminado em `#` (observação do QA na T2).
- S28 coberto na parte da T6 (automatizado): dicionário marcado nas 5 rotas, na tela, nos atributos de texto e no `<head>`, com caso negativo. Pendente: menu (T7) e estados do botão de tema (T8).
- S30 coberto para `/`, `#sobre`, `#trajetoria`, `#contato`, título, descrição e `app-ads.txt` (automatizado, pasta temporária). Pendente: tema sem preferência salva (T8).
- S33 continua passando (**simulado**). S5: `check-dist` agora exige conteúdo dentro do `main` (header e footer sozinhos não contam).
- Licenças OFL-1.1 (decisão do usuário): `git hash-object` igual ao do `LICENSE` de cada pacote instalado (`a1986906…`, `3c49f41b…`, `d0a53ffa…`) e `cmp` sem diferença; teste novo compara os bytes e o apontamento no aviso.
- Comentário `@license`: pela leitura do Vite 8.4.1 instalado, o build minificado descarta comentários legais (`legal: !options.minify`); corrigido em `vite.config.ts` (`rolldownOptions.output.comments.legal`). **Não provado**: depende do C9.
- Pendente (C9 e C11): build real; `dist/licenses/*` iguais a `public/licenses/*`; `@license Apache-2.0` no JS gerado; hidratação no navegador. O `dist/` atual é anterior à T6. S12, S19, S25, S39, S40: preparados, provas na T9. Âncora sob o header fixo (`--size-header` com `scroll-padding-top`) e quebra da navegação no celular não observadas em navegador.
- Além dos ADRs: atributo `data-year` ao lado de `data-route` (o navegador repete o ano do build ao hidratar).
- Textos novos para o usuário: "Pular para o conteúdo", "Navegação principal" (nome acessível) e "Sobre", "Apps", "Open Source", "Trajetória", "Contato" também como títulos das seções.
- Contraste (nota do QA): a T6 não acrescenta uso de borda `--color-accent` (header usa sublinhado; a 404 usa o botão principal).
- Favicon (observação da T2): continua ausente; decisão do usuário.
- Release: nada publicado. No novo site: header fixo, footer, Home com as cinco seções, páginas dos apps e "não encontrado" no mesmo layout. Volta atrás: descartar as mudanças não commitadas (apagar arquivos pede aprovação). Saúde: `validate` verde; no C9, `check-dist` verde; no C11, console sem erros.
- Build real (**real**; C9 executado pelo Conductor com aprovação, 2026-12-04): `npm run build` com saída 0; CSS 17,71 kB (gzip 3,71), JS 230,84 kB (gzip 73,45); 5 páginas; `check-dist` verde; `dist/licenses/` com Apache 2.0 e 3 OFL idênticos a `public/` (`cmp`); `@license Apache-2.0` uma vez no JS; os 5 HTML com `data-year`; `app-ads.txt` idêntico ao de `origin/main`.
**Revisão (Tech Lead, 2026-12-04):** aprovada. `npm run validate` repetido com saída 0 (80 arquivos no lint, 15 arquivos e 521 testes). `dist/` conferido só por leitura: nenhum fonte ou arquivo público mais novo que o build; os 4 textos de licença iguais (`cmp`); comentário `@license` presente; `app-ads.txt` igual ao de `origin/main`; HTML da Home e da `404` com layout, âncoras e `data-year`. S14, S16 (**simulados**), S17, S28 (parte da T6) e S30 (parte da T6) cobertos; S33 continua passando (**simulado**). Licenças OFL (decisão do usuário em `decisions.md`) cobertas; fecham as pendências de licença da T5.
- Aceitos, sem mudar o escopo: `data-year` (concretiza o ano do footer do ADR 003; vale registrar no ADR 001 na próxima revisão de ADRs); comentários legais mantidos em `vite.config.ts` (comprovado no C9); `check-dist` mais rígido com `#` final e `main` vazio.
- Pendente: resultado do C11 (usuário olhando o `preview`); erro de hidratação ou falha de navegação ali **reabre a T6**. S12, S19, S25, S39 e S40 seguem para a T9. Textos novos ("Pular para o conteúdo", "Navegação principal", títulos das seções) entram no S39.
- Favicon: ausente aqui e no `index.html` de `origin/main` (sem regressão). Decisão visual do usuário antes da T9, porque o pedido de `/favicon.ico` responde 404 no `preview` e pode afetar S18 e S29. O ADR 004 prevê o favicon em `public/`.
- Sugestão, fora do escopo até o usuário aceitar: o `check-dist` passar a exigir os 4 textos de licença e o `@license` no JS (hoje só o C9 conferido à mão pega a perda).
- Para a T7: o botão do menu não pode ficar visível sem JavaScript (o teste atual exige HTML entregue sem controle no header; ajustar preservando essa intenção); a altura de `--size-header` no celular (7rem) supõe a navegação quebrada abaixo da marca e precisa valer para o header que a T7 entregar, com e sem JavaScript, sem esconder o título da âncora.
- Para o B3: `healthRelated` opcional e ausente faria o teste de aviso de saúde (ADR 003) passar sem exigir nada; definir o valor de cada app quando confirmado.
**Devolvida porque:**

---

### Tarefa T7: Menu do celular

**Objetivo:** até 760px a navegação vira um menu utilizável por teclado e toque, que continua utilizável sem JavaScript.
**Área:** header e menu, conteúdo PT-BR (rótulos)  ·  **Depende de:** T6
**Cenários cobertos:** S15; extensão de S28 (menu aberto); preparo de S20, S25, S32 e S34 (T9)
**O que verificar:**
- AC14, AC23 e AC26: abre e fecha por teclado e clique, informa o estado, fecha ao escolher item e com Esc sem perder o foco; itens fechados não recebem foco;
- sem JavaScript, ou com o arquivo de script ausente, bloqueado ou lento, a navegação continua acessível no celular e nenhum controle visível fica permanentemente sem funcionar;
- redimensionar entre 760 e 761px com o menu aberto e voltar pelo histórico não deixa estado quebrado; em tela baixa todos os itens são alcançáveis.

**Comandos:**
- **Antes:** nenhum.
- **Durante (opcional):** C10.
- **Depois:** C9 e C11. Encerrar o servidor ao fim.

**Definition of Done:**
- [x] testes direcionados passando
- [x] cenários acima com evidência (toque em aparelho real **pendente** até o M1)
- [x] notas de release e volta atrás, quando relevantes
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-04. Diferenças visuais aceitas pelo usuário (`decisions.md`); T6 e T7 no commit `2893aab`, enviado, com CI verde no PR #2 (execução 47470811253, conferida em 2026-12-05). Resultado do C11 (inclusive favicon na aba) ainda não registrado: segue no roteiro da T9; falha reabre a tarefa
**Evidência:** (Developer, 2026-12-04, branch `feat/b1-base` sobre `ae696e5` e a T6 sem commit; nenhum build, instalação, servidor ou alteração de git)
- Escopo: T7 mais os dois acréscimos aprovados pelo usuário (favicon; `check-dist` exige licenças e `@license`), registrados em `decisions.md`.
- Arquivos novos: `src/layout/Navigation.tsx`, `src/layout/menu.test.tsx`, `src/test/header-styles.ts`, `public/favicon.svg`, `src/styles/favicon.test.ts`. Alterados: `src/layout/{Header.tsx,Header.module.css,navigation.test.tsx}`, `src/styles/tokens.css`, `src/components/Button.tsx` (o `IconButton` aceita `ref`), `src/pages/HomePage.tsx` (seções com `tabIndex={-1}`), `src/content/{types.ts,pt-BR/site.ts}`, `index.html`, `scripts/{check-dist.ts,check-dist.test.ts,test-artifact.ts}`. Sem dependência nova.
- Validação: `npm run validate` com saída 0: `tsc --noEmit` sem erros; `biome ci .` "Checked 85 files in 19ms. No fixes applied."; `vitest run` "Test Files 17 passed (17), Tests 571 passed (571)". Hash de `git status --porcelain --untracked-files=all` igual antes e depois (`37457175…`). Execuções anteriores falharam por tipo (1 teste novo), lint (`favicon.svg` sem `<title>`, propriedade CSS repetida) e testes novos mal montados; corrigidos.
- S15 coberto, **simulado** (jsdom, `user-event`, com as regras `display` do CSS do header aplicadas à mão, porque o jsdom não avalia consulta de mídia): abre e fecha por clique, Enter e espaço; `aria-expanded`; itens fechados fora da ordem de foco; itens abertos logo após o botão; Esc devolve o foco ao botão (sem tirá-lo de outro lugar); escolher item fecha e leva o foco à seção (ou ao botão, a partir de outra página); fecha quando o foco sai da navegação, no histórico (`popstate`, `pageshow` persistido) e ao passar de 760px (`matchMedia` simulado). Toque em aparelho real: **pendente** (M1).
- Sem JavaScript (preparo de S20 e S32, **simulado**): o HTML entregue das 5 saídas não tem botão nem `data-menu` e tem os 5 itens; o botão só aparece após a hidratação, sem erro recuperável; a única regra CSS que esconde a lista exige o atributo escrito pelo script. O teste anterior do header sem controle passa sem alteração.
- `--size-header` até 760px: 7rem sem script, 4rem com script (`:root:has([data-menu])`; sem suporte a `:has`, fica 7rem, que só sobra espaço). Altura real, âncora, tela baixa e 760/761px: **pendentes** (S34, C11).
- S28 estendido (automatizado): dicionário marcado com o menu aberto nas 5 rotas. Texto novo (S39): "Menu" (nome acessível do botão).
- S25 preparado. S20, S32, S34: **pendentes** (navegador). S14, S16, S33 continuam passando.
- Favicon (automatizado): SVG só com formas, cores iguais aos tokens `--color-accent` e `--color-surface` escuro, `<title>` "LT"; ligado no modelo e nas 5 páginas; `check-dist` aceita e reprova a falta do arquivo. Aparência na aba: **pendente** (usuário). Navegadores sem favicon SVG (Safari antigo): não verificado.
- S5 estendido (automatizado, pasta temporária, **simulado**): `check-dist` exige os 4 textos de licença (ausente ou vazio reprova) e `@license Apache-2.0` em algum JS. Artefato real: **pendente** (C9). O `dist/` atual é anterior e não tem o favicon.
- Para a revisão, além do mockup: a lista aberta fica sobre a página (não empurra); o botão fica antes da lista, na navegação (na T8, o botão de tema em `.actions` ficará à direita dele; no mockup a ordem é a inversa); ícone vira "fechar" quando aberto. No celular com script, o header encolhe após a hidratação (a navegação sai de baixo da marca): deslocamento de layout a observar no C11 e medir no S29.
- Release: nada publicado. No novo site: menu no celular e favicon. Volta atrás: descartar as mudanças da T7 (apagar arquivos novos pede aprovação); a T6 sem commit divide arquivos com a T7. Saúde: `validate` verde; no C9, `check-dist` verde; no C11, console sem erros e favicon na aba.
- Build real (**real**; C9 executado pelo Conductor com aprovação, 2026-12-04; substitui os "pendente (C9)" acima): `npm run build` com saída 0; CSS 18,60 kB (gzip 3,89), JS 232,28 kB (gzip 73,97); 5 páginas; `check-dist` verde; `dist/favicon.svg` igual a `public/` e ligado nos 5 HTML; 4 licenças em `dist/licenses/`; `@license` no JS; `app-ads.txt` igual ao de `origin/main`.
**Revisão (Tech Lead, 2026-12-04):** aprovada. `npm run validate` repetido com saída 0 (85 arquivos no lint, 17 arquivos e 571 testes); `git status` com o mesmo hash antes e depois. `dist/` conferido só por leitura: nenhum fonte mais novo que o build; favicon, ligações, licenças (`cmp`), `@license` e `app-ads.txt` conferidos; HTML da Home sem botão; regras do menu presentes no CSS gerado. S15 coberto (**simulado**); S28 estendido; S5 estendido (artefato real no C9); preparo de S20, S25, S32 e S34. Toque em aparelho real pendente até o M1.
- Pendente do usuário (ponto de parada 6, diferenças em relação ao mockup além do ADR 004): (a) a lista aberta fica sobre a página (no mockup ela empurra o conteúdo); (b) o ícone vira "fechar" (no mockup não muda); (c) botão de menu antes da lista, o que deixa o botão de tema da T8 à direita dele (no mockup, tema e depois menu); (d) itens do menu aberto em `on-surface-variant` (no mockup, `on-surface`; as duas passam no contraste). Recomendação: aceitar (a) a (c), que mantêm itens alcançáveis em tela baixa e ordem de foco igual à visual.
- Sem ponto de parada: "Menu" e o título "LT" não são afirmações públicas (entram no S39); deslocamento de layout na hidratação decorre de AC26 e S32 (estimativa abaixo de 0,1 plausível, **não medida**; S29); seções focáveis podem mostrar anel de foco em volta da seção após escolha por teclado, também no computador (olhar no C11 e S25); sem suporte a `:has`, o próprio header continua com 7rem de altura mínima, não só o espaço das âncoras (navegadores antigos; aceito).
- Pendente: resultado do C11 (inclui a aparência do favicon na aba, pedida na decisão do usuário); S20, S25, S32 e S34 na T9.
- Para a T8: botão de tema só após o script (o HTML entregue segue sem controle no header); os testes que contam botões e a ordem de foco precisam ser ajustados preservando a intenção; conferir marca e dois botões em 320px; a posição do botão segue a resposta do item (c).
**Devolvida porque:**

---

### Tarefa T8: Tema claro e escuro

**Objetivo:** o site abre escuro na primeira visita, o botão alterna em todas as páginas e a escolha persiste sem piscar, mesmo com armazenamento indisponível.
**Área:** modelo `index.html` (script no `<head>`), botão de tema, header, conteúdo PT-BR  ·  **Depende de:** T7
**Cenários cobertos:** S21, S22, S24; extensão de S28 (dois estados do botão), S30 (sem preferência salva, escuro) e S33 (tema claro salvo); preparo de S20, S23, S32 e S37 (T9)
**O que verificar:**
- AC19 a AC22 e a seção "Tema" do ADR 004: chave `lt-theme`, preferência do sistema ignorada, script antes dos estilos e concordando com o botão em chave e valores;
- ícone, nome acessível, `color-scheme` e `theme-color` coerentes; persistência ao navegar, recarregar e em `pageshow`; várias trocas mantêm a última;
- acesso, leitura ou escrita lançando erro, armazenamento cheio e valor inválido: abre escuro e o botão funciona;
- sem JavaScript, ou com o script do site falhando, não sobra botão de tema sem função.

**Comandos:**
- **Antes:** nenhum.
- **Durante (opcional):** C10.
- **Depois:** C9 e C11, para conferir a ordem do script no HTML gerado e a hidratação. Encerrar o servidor ao fim.

**Definition of Done:**
- [x] testes direcionados passando
- [x] cenários acima com evidência (armazenamento por mock declarado **simulado**)
- [x] notas de release e volta atrás (a chave de preferência é o único dado novo no navegador)
- [x] revisada pelo Tech Lead

**Situação:** concluída; aprovada na revisão em 2026-12-05, sem commit; resultado do C11 pendente (falha reabre a tarefa)
**Evidência:** (Developer, 2026-12-05, branch `feat/b1-base` sobre `2893aab`, nada commitado; nenhum build, instalação, servidor ou alteração de git)
- Arquivos novos: `src/theme/theme.ts`, `theme.test.tsx`, `src/layout/ThemeToggle.tsx`, `ThemeToggle.module.css`, `src/test/head-script.ts`. Alterados: `index.html` (`theme-color` e script no `<head>`), `src/layout/{Header.tsx,Header.module.css,menu.test.tsx,navigation.test.tsx}`, `src/content/{types.ts,pt-BR/site.ts}`, `src/hydration.test.tsx`. Sem dependência nova.
- Validação: `npm run validate` com saída 0: `tsc --noEmit` sem erros; `biome ci .` "Checked 90 files in 18ms. No fixes applied."; `vitest run` "Test Files 18 passed (18), Tests 624 passed (624)". A execução anterior falhou no lint (formatação de `menu.test.tsx` e ordem de imports em `theme.test.tsx`); corrigido.
- S21 coberto (automatizado, **simulado** em jsdom): o script do modelo é executado como escrito; sem nada salvo, escuro mesmo com o sistema em claro; script sem atributos, antes de qualquer folha de estilo no modelo; mesma chave do botão; cores do `theme-color` iguais a `--color-surface` dos dois temas. Ordem no HTML gerado: **pendente** (C9).
- S22 coberto (**simulado**): alterna por clique, Enter e espaço nas 5 rotas, com atributo, `theme-color`, nome acessível e chave coerentes; várias trocas; nova página e recarga simuladas; `pageshow` persistido aplica a escolha salva e mantém o tema se o valor for inválido ou a leitura falhar. `color-scheme` e escolha do ícone: leitura do CSS. Persistência real e ausência de piscada: **pendentes** (S23).
- S24 coberto, **simulado** (mocks): acesso, leitura e escrita lançando erro, cota cheia e valores inválidos. Bloqueio real: **pendente** (S37).
- S28 estendido (dicionário marcado, 5 rotas, dois estados do botão); S30 (sem preferência salva, escuro) e S33 (tema claro salvo, 5 rotas e `404` em qualquer endereço) cobertos, **simulados**.
- Sem script: o HTML entregue segue sem botão (preparo de S20 e S32). Testes ajustados: ordem de foco no computador (8 paradas, a última é o tema), no celular (menu e depois tema) e contagem de botões.
- Layout: no celular com script, espaço entre marca e botões de 8px; a marca pode quebrar em vez de empurrar botão para fora. Estimativa por conta em 320px: cerca de 272px; **não medida** (S12, S40). No computador, a navegação se desloca para a esquerda quando o botão aparece após a hidratação (olhar no C11 e S29).
- Observação do QA sobre perda de foco do menu (script lento ou mudança de largura): não alterada (comportamento da T7, fora da T8); segue para S32 e S34. O botão de tema fica visível nas duas larguras.
- Textos novos (S39): "Ativar tema claro" e "Ativar tema escuro" (nome acessível do botão).
- Release: nada publicado. No novo site: botão de tema claro/escuro em todas as páginas; primeira visita escura; escolha salva. Único dado novo no navegador: `localStorage['lt-theme']` (`light` ou `dark`). Volta atrás: descartar as mudanças da T8 (apagar arquivos novos pede aprovação); a chave que sobrar no navegador é inofensiva. Saúde: `validate` verde; no C9, `check-dist` verde e script antes da folha de estilo; no C11, console sem erros e escolha mantida ao recarregar.
- Pendente: C9, C11; S12, S20, S23, S25, S26, S32, S36 a S40.
- Build real (**real**; C9 executado pelo Conductor com aprovação, 2026-12-05; substitui os "pendente (C9)" acima): `npm run build` com saída 0; CSS 18,79 kB (gzip 3,94), JS 233,40 kB (gzip 74,33); 5 páginas; `check-dist` verde; nos 5 HTML o script do tema vem antes da folha de estilo; `app-ads.txt` igual ao de `origin/main`. C11: `preview` em `localhost:4173` para o usuário, sem resultado até a revisão.
**Revisão (Tech Lead, 2026-12-05):** aprovada, sem correções. `npm run validate` repetido com saída 0 (90 arquivos no lint, 18 arquivos e 624 testes). `dist/` conferido só por leitura: nenhum fonte mais novo que o build; script antes da folha de estilo nos 5 HTML; `app-ads.txt` igual (`cmp`); no CSS gerado, nenhuma regra posterior anula a escolha do ícone. AC19 a AC22: S21, S22, S24 cobertos (**simulados**); S28, S30, S33 estendidos (**simulados**). Persistência e piscada (S23) e bloqueio real (S37) na T9.
- Observações, sem reprovar: no computador a navegação se desloca (cerca de 52px, por conta) quando o botão aparece após a hidratação (olhar no C11 e medir CLS no S29); header em 320px só calculado (S12, S40); a ordem script antes de estilo no artefato é provada pelo C9 conferido à mão, não pelo `check-dist` (regra nova é sugestão, depende do usuário e pede novo C9).
**Devolvida porque:**

---

### Tarefa T9: Prova final do bloco

**Objetivo:** o bloco está provado sobre um build limpo, com validação completa, auditoria, Lighthouse, roteiro manual do usuário e relatório do QA cenário a cenário.
**Área:** evidências na pasta do bloco (`qa-report.md` é do QA); correções dentro do escopo aprovado  ·  **Depende de:** T3, T8
**Cenários cobertos:** S1, S29, S31 (finais); S6, S8, S10, S12, S13, S18, S19, S20, S23, S25, S26, S27, S32, S34, S36, S37, S38, S39, S40 (roteiro manual do usuário); S3 e S7 conforme houver push; conferência de S33 e S35 no `validate`
**O que verificar:**
- roteiro em PT-BR, passo a passo, cobrindo cada cenário manual com o resultado esperado, repetindo a lista inteira a cada resposta (seção 11 do `AGENTS.md`); inclui desfazer as configurações de navegador alteradas (S13, S20, S26, S27, S32, S37, S40);
- S29: Home e uma rota de app, celular e computador, 4 categorias acima de 90, com versões e notas (4 medições); abaixo de 90 com correção em arquitetura, fontes ou desenho é ponto de parada;
- S1 registra versões e commit; `origin/main` e o site atual sem alteração;
- o que não puder ser provado fica **pendente**, e a prova no endereço público fica para o M1.

**Comandos:**
- **Antes de tudo:** encerrar o `preview` aberto na T8 (controle de processo, pede aprovação) antes do C8. Commit da T8 antes do build final é recomendado (decisão do usuário), para o S1 registrar um commit e o S3 cobrir a T8.
- **Antes (Conductor):** C7, C8, depois `npm run validate`, C9 e C11, nesta ordem. C8 apaga e recria `node_modules`.
- **Durante:** C12, um OK por medição, ou o usuário mede pelo Chrome DevTools. Para o C12, a versão exata do Lighthouse precisa ser informada no pedido; consultá-la no registro (`npm view lighthouse version`) não está na tabela C e pede aprovação própria. Qualquer correção de código exige novo C9 e novo C11.
- **Depois:** encerrar o processo do `preview`. Commit, push e PR para `redesign` são do usuário.

**Definition of Done:**
- [ ] `npm run validate` e build limpo passando
- [ ] todos os cenários S1 a S40 com situação, meio e evidência no `qa-report.md`
- [ ] notas de release, volta atrás e saúde
- [ ] revisada pelo Tech Lead e linha do plano atualizada

**Situação:** parcial (2026-12-05): parte automatizada feita junto com B2 a B5; roteiro manual, relatório do QA e revisão do Tech Lead pendentes
**Evidência:** `validate` ok (746 testes, jsdom, **simulado**); build real e `check-dist` ok; `npm audit` 0; Lighthouse 13.7.0 contra o `preview` local, 100 nas 4 categorias. Detalhes e pendências em `final-report.md`.
**Devolvida porque:**
