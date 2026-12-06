# 002 — Publicação via GitHub Actions, estratégia de branches e rollback

- **Date:** 2026-12-04
- **Status:** accepted (usuário, 2026-12-04)

## Contexto

Hoje o site são arquivos na raiz de `main` (`index.html`, `app-ads.txt`, `_config.yml`). Premissa a confirmar nas configurações do repositório: o Pages publica por "Deploy from a branch", `main`, raiz.

Decisões do usuário (2026-12-04): primeira publicação (M1) ao fechar o B3; no M1 o Pages passa a publicar via GitHub Actions, com aprovação na hora; `design/` é versionada e fica fora do site.

Risco central: se o código novo chegar a `main` enquanto o Pages publica a branch, o site publica o modelo do Vite sem build e quebra. `/app-ads.txt` e as páginas legais precisam continuar respondendo.

## Decisão

### Branches

- `redesign`: branch de integração, criada a partir de `main`, recebe B1 a B3. Blocos podem usar branches curtas (por exemplo, `feat/b1-base`) com PR para `redesign`.
- Nada de `redesign` vai para `main` antes do M1. Correção urgente no site atual vai direto para `main` e depois é trazida para `redesign` por merge (sem rebase da branch compartilhada).
- `design/` entra no git apenas por `redesign`. Se precisar ir para `main` antes do M1, adicionar `design/` ao `exclude` do `_config.yml` no mesmo commit.
- Depois do M1, `redesign` é encerrada; B4 e B5 usam branches curtas com PR para `main`.

### Fluxos de trabalho

- `ci.yml`: em PRs para `main` e `redesign` e em pushes para `redesign`; roda `npm ci`, `npm run validate`, `npm run build`. Não publica.
- `deploy.yml`: em push para `main` e manual (`workflow_dispatch`). Job de build (os mesmos passos) envia **somente `dist/`**; job de deploy depende dele, roda só em `refs/heads/main`, no ambiente `github-pages`, com `pages: write` e `id-token: write` (o restante `contents: read`); `concurrency` único para Pages, sem cancelar publicação em andamento.
- Ações: `actions/checkout@v7`, `actions/setup-node@v7` (com `.nvmrc` e cache do npm), `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5` (versões atuais nas páginas de releases em 2026-12-04; os exemplos da [documentação](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) ainda citam versões anteriores, então ler as notas de cada release). `configure-pages` não é usado: a base é fixa em `/`.
- No B1 os fluxos existem só em `redesign`; o `deploy.yml` não é acionado (AC7).

### Arquivos

- `app-ads.txt` é movido com `git mv` para `public/app-ads.txt`; o Vite copia `public/` sem transformar para a raiz do artefato. Um teste compara o conteúdo exato. Arquivos ocultos não entram no artefato por padrão (`include-hidden-files: false`).
- `_config.yml` é removido em `redesign`: com Actions e artefato `dist/`, o Jekyll não participa.

### Ordem do M1

Dois passos em `main`, para provar o caminho novo com o conteúdo antigo. Commits, pushes, merges e mudanças de configuração são do usuário ou aprovados por ele.

**Preparação** (pode ser dias antes)

1. Marcar `main` com a tag `pre-redesign`.
2. PR para `main` contendo só um `deploy.yml` de passagem: copia **apenas** `index.html` e `app-ads.txt` para `_site/` e publica. Com a origem ainda na branch, o conteúdo do site não muda, qualquer que seja o resultado desse fluxo.
3. Com aprovação, mudar Settings → Pages → Source para "GitHub Actions".
4. Executar o `deploy.yml` manualmente. Conferir: Home idêntica, `/app-ads.txt`, as 3 páginas legais. Falhou: voltar a origem para a branch `main`, raiz.

A [documentação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) não afirma que a última publicação continua no ar entre os passos 3 e 4. É o esperado, mas não verificado: fazer os dois em sequência e conferir imediatamente.

**Publicação**

5. Trazer `main` para `redesign` (conflito em `deploy.yml` resolve a favor da versão de `redesign`). CI verde e critérios do M1 atendidos.
6. Merge de `redesign` em `main` com **merge commit** (não squash). O push publica o site novo; se o build falhar, a publicação anterior permanece.
7. Verificação de saúde: `/`, as 3 páginas de app abertas diretamente e recarregadas, um endereço inexistente, `/app-ads.txt` idêntico, as 3 páginas legais, tema, e-mail, LinkedIn e GitHub, no computador e no celular. Considerar o cache do Pages (alguns minutos) antes de concluir.

### Rollback

| Situação | Ação |
| --- | --- |
| Voltar ao site antigo depois do M1 | `git revert -m 1 <merge>` em `main`. Isso restaura os arquivos antigos e o `deploy.yml` de passagem, que republica o site antigo. Não muda configuração |
| Falha do próprio Actions ou do Pages | Garantir que `main` tem o site antigo (antes do passo 6, ou depois do revert acima) e voltar a origem para a branch `main`, raiz. **Nunca** apontar a origem para a branch enquanto `main` tiver o código novo |
| Publicação ruim após o M1 | Reverter o commit ou PR em `main`; o fluxo publica de novo. Alternativa rápida: reexecutar todos os jobs da última execução boa |

Depois de reverter o merge do M1, para republicar é preciso reverter o revert antes de um novo merge.

### Sinais de saúde

Não há analytics nem logs de acesso. Saúde = execução do `deploy.yml` verde mais a verificação do passo 7. Erros de uso no navegador não são coletados.

## Alternativas consideradas

- **Merge no M1 e só depois mudar a origem.** Perdeu: entre os dois passos o Pages publicaria o código-fonte e o site quebraria.
- **Mudar a origem e fazer o merge em seguida, sem o fluxo de passagem.** Um PR a menos. Perdeu: a primeira prova de permissões e ambiente seria junto com o site novo, o disparo manual não existe antes de o arquivo estar em `main`, e voltar ao site antigo exigiria revert **e** troca de configuração, em ordem.
- **Publicar `dist/` em uma branch `gh-pages`.** Perdeu: o usuário escolheu Actions; versionaria arquivos gerados.
- **Versionar o build na raiz de `main`.** Perdeu: mistura fonte e gerado, convida a publicar algo desatualizado.
- **Trunk em `main` com o site novo escondido em subpasta.** Perdeu: exporia conteúdo não confirmado.

## Consequências

- Build quebrado nunca substitui o site no ar, e o artefato contém só o que foi gerado.
- Há um PR extra em `main` antes do M1, sem mudança visível.
- `redesign` vive por três blocos e pode divergir; o risco é pequeno porque `main` quase não muda.
- Publicar passa a depender do GitHub Actions e do npm estarem disponíveis; `npm ci` com lockfile garante reprodutibilidade.
- Atualizar `app-ads.txt` passa a ser em `public/`.
- `design/`, `docs/` e `.beltcrew/` ficam visíveis no repositório (se ele for público), embora fora do site. O mockup contém dados fictícios.
- As páginas legais dependem de outros repositórios: este fluxo não as altera, só as confere.

## Quando revisitar

- Domínio próprio, ambiente de pré-visualização por PR ou saída do GitHub Pages.
- Mudança de versão maior nas ações usadas.
- Necessidade de monitoramento de erros ou disponibilidade (depende de `<to be defined>` no `AGENTS.md`).
