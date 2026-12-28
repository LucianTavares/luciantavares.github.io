# Guia de publicação e volta atrás

Como publicar o novo site pela primeira vez, como saber se está saudável e como voltar. Base: [ADR 002](architecture/decisions/002-publicacao-branches-e-rollback.md).

> **Situação em 2026-12-06:** o M1 foi publicado. Passos feitos: tag `pre-redesign` em `bc65ab0` (passo 1); PR #3 com o `deploy.yml` de passagem (passo 2); Pages mudado para GitHub Actions e Deploy manual com o site antigo idêntico (passos 3 e 4); `main` trazida para `redesign` e PR #4 mergeado com merge commit, `a03ff51` (passos 5 e 6); conferência por `curl` (passo 7). **O rollback continua sem ser exercitado.** Os passos abaixo ficam como registro e para uma eventual repetição.

## Quem faz o quê

Commits, pushes, merges, tags e mudanças nas configurações do repositório são **do usuário**. O assistente só os faz se o usuário pedir ou aprovar na hora. Builds e servidores locais (`npm run build`, `npm run preview`) são de risco baixo (`AGENTS.md`, seção 2).

## Antes de tudo: o risco a evitar

Enquanto o GitHub Pages publicava direto da branch `main` (modo anterior ao M1), o código novo **não pode chegar a `main`**: o site publicaria o código-fonte, sem build, e quebraria. Isso valeu até o M1; hoje o Pages usa GitHub Actions e o risco acabou. Ao voltar a origem para a branch, **não** deixe o código novo em `main` (veja a volta atrás).

Correção urgente no site atual vai direto para `main` e depois é trazida para `redesign` por merge, sem rebase de `redesign`. Se `design/` precisar ir para `main` antes do M1, entra no `exclude` do `_config.yml` no mesmo commit.

## Fluxos automáticos

| Arquivo | Quando roda | O que faz |
| --- | --- | --- |
| `.github/workflows/ci.yml` | PR para `main` ou `redesign`; push em `redesign` | `npm ci`, `npm run validate`, `npm run build`. Não publica |
| `.github/workflows/deploy.yml` | push em `main`; disparo manual | Repete os passos acima, envia somente `dist/` e publica. A publicação só roda em `main` |

O disparo manual só aparece no GitHub depois que o arquivo existe na branch padrão (`main`).

## Publicação do M1

São dois passos em `main`: primeiro provar o caminho novo com o conteúdo antigo, depois publicar o site novo.

### Preparação (pode ser dias antes)

Antes de começar, abra os endereços da lista de [verificação de saúde](#sinais-de-saúde) que já existem hoje (Home, `/app-ads.txt` e as 3 páginas legais) e anote como respondem. É a referência para comparar depois.

1. **(Usuário)** Marcar `main` com a tag `pre-redesign` e enviar a tag ao GitHub:

   ```sh
   git fetch origin
   git tag pre-redesign origin/main
   git push origin pre-redesign
   ```

2. **(Usuário)** Abrir e fazer merge de um PR para `main` contendo **só** o `deploy.yml` de passagem (modelo abaixo), em `.github/workflows/deploy.yml`. O merge dispara o fluxo; com a origem ainda na branch, o conteúdo do site não muda, qualquer que seja o resultado.
3. **(Usuário, com aprovação na hora)** Em **Settings → Pages → Build and deployment → Source**, escolher **GitHub Actions** ([documentação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)). Não é preciso criar nenhum fluxo sugerido pelo GitHub.
4. **(Usuário)** Logo em seguida, em **Actions → Deploy → Run workflow**, escolher `main` e executar. Conferir: Home idêntica, `/app-ads.txt` e as 3 páginas legais.
   - **Falhou:** voltar a origem para **Deploy from a branch**, branch `main`, pasta raiz.
   - Se a publicação for barrada pelo ambiente, conferir em **Settings → Environments → github-pages** se `main` está autorizada.

Não está verificado que a última publicação continua no ar entre os passos 3 e 4 (a documentação não afirma). Faça os dois em sequência e confira imediatamente.

#### Modelo do `deploy.yml` de passagem

Copia **apenas** `index.html` e `app-ads.txt` da raiz de `main`. Este modelo nunca foi executado.

```yaml
# Temporary: publishes the current static site through GitHub Actions (ADR 002).
name: Deploy

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - run: mkdir _site && cp index.html app-ads.txt _site/
      - uses: actions/upload-pages-artifact@v5
        with:
          path: _site

  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

### Publicação

5. **(Usuário)** Trazer `main` para `redesign` por merge. O conflito em `deploy.yml` se resolve **a favor da versão de `redesign`**. Abrir o PR de `redesign` para `main`, com o CI verde e os critérios do M1 atendidos.
6. **(Usuário)** Fazer o merge com **merge commit** ("Create a merge commit"; nunca squash nem rebase, porque o rollback depende dele). O push em `main` publica o site novo. Se o build falhar, a publicação anterior permanece.
7. Fazer a [verificação de saúde](#sinais-de-saúde).

Depois do M1, `redesign` é encerrada; os blocos seguintes usam branches curtas com PR para `main`.

## Apresentação do BeltCrew

O fluxo **Deploy** baixa o PDF de `docs/apresentacao/beltcrew-apresentacao.pdf` no `main` do BeltCrew e gera os slides antes do build. Ele roda a cada push em `main`, todo dia às 06h (Brasília) e pelo botão **Run workflow**. O que mudar no PDF vai ao ar sem revisão aqui.

- **Falha** (PDF movido, renomeado ou inválido): o fluxo fica vermelho e a publicação anterior permanece. Enquanto falhar, nenhuma outra mudança do site é publicada; corrija o caminho em `scripts/sync-presentation.ts`.
- **PDF ruim no ar:** corrija no BeltCrew e use **Run workflow**. Para parar a automação, remova o passo `sync-presentation` do `deploy.yml`; o site volta à cópia do repositório.
- O GitHub desativa o agendamento após 60 dias sem atividade no repositório; reative em **Actions**.
- A cópia no repositório serve ao desenvolvimento local e pode ficar atrás. Para atualizá-la: `node scripts/sync-presentation.ts`.

## Sinais de saúde

Não há analytics nem logs de acesso, e erros no navegador dos visitantes não são coletados. Saudável significa:

1. a execução do fluxo **Deploy** está verde em **Actions**; e
2. a conferência abaixo passa, no computador e no celular, em `https://luciantavares.github.io`. O cache do Pages leva alguns minutos: espere antes de concluir que falhou.

| Conferir | Esperado |
| --- | --- |
| `/` e `/en/` | Home nova em português e em inglês, com estilos e fontes |
| `/apps/com-deus/`, `/apps/movimentos-de-amor/`, `/apps/glicemia-facil/` e os mesmos caminhos sob `/en/` | abrem direto pelo endereço e continuam iguais ao recarregar, com ícone, capturas e links de privacidade |
| um endereço sem a barra final, por exemplo `/apps/com-deus` | o Pages redireciona para o endereço com barra (o `preview` local não faz isso) |
| um endereço inexistente, por exemplo `/nao-existe/outro` | página "não encontrado", com estilos, volta à Home e link para `/en/` |
| botão `EN` / `PT` no topo | leva à mesma página no outro idioma |
| `/sitemap.xml` | lista as 8 páginas (4 em português e 4 em inglês) |
| `/robots.txt` | libera o site e aponta para o sitemap |
| `/og/home.png`, `/og/com-deus.png`, `/og/movimentos-de-amor.png`, `/og/glicemia-facil.png` | imagens de compartilhamento abrem; conferir a prévia colando o endereço no LinkedIn |
| `/app-ads.txt` | exatamente `google.com, pub-9377610551433063, DIRECT, f08c47fec0942fa0` (58 bytes, sem quebra de linha no final) |
| `/com-deus-legal/`, `/movimentos-de-amor-legal/`, `/glicemia-facil-legal/` | respondem como antes (vêm de outros repositórios; este fluxo não as altera) |
| botão de tema | alterna e a escolha permanece |
| links de e-mail, LinkedIn, GitHub, BeltCrew e Google Play | abrem os destinos certos |

## Volta atrás (rollback)

**Ainda não exercitado.** Todas as ações abaixo são do usuário ou pedem aprovação.

| Situação | Ação |
| --- | --- |
| Voltar ao site antigo depois do M1 | `git revert -m 1 <merge>` em `main` e push (ou o botão **Revert** do PR do M1, com merge do PR gerado). Restaura os arquivos antigos e o `deploy.yml` de passagem, que republica o site antigo. Não muda configuração |
| Falha do próprio GitHub Actions ou do Pages | **Primeiro** garantir que `main` tem o site antigo (porque o M1 ainda não passou do passo 6, ou pelo revert acima). **Depois** voltar a origem para **Deploy from a branch**, `main`, raiz |
| Publicação ruim após o M1 | Reverter o commit ou PR em `main`; o fluxo publica de novo |
| Alternativa rápida para publicação ruim | Em **Actions**, abrir a última execução boa e usar **Re-run all jobs**. Reconstrói o mesmo commit daquela execução e só é permitido [até 30 dias depois dela](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs). `main` continua com o problema: o próximo push publica de novo, então reverta em seguida |

> **Nunca** aponte a origem do Pages para a branch enquanto `main` tiver o código novo.

Depois de reverter o merge do M1, um novo merge de `redesign` não traz de volta o que foi revertido: é preciso **reverter o revert** antes. Faça isso em uma branch, junto com a correção, e leve a `main` por PR com merge commit.

Depois de qualquer volta, repita a verificação de saúde (com o site antigo, compare com a referência anotada antes do M1; páginas de app, páginas em `/en/`, sitemap, `robots.txt`, imagens de compartilhamento e "não encontrado" novos deixam de existir). O único dado que o novo site grava no navegador é a escolha de tema (`lt-theme`), que o site antigo ignora. Buscadores podem manter por algum tempo endereços que deixaram de existir.

## Versões das ações

Notas de release consultadas em 2026-12-04, por leitura resumida das páginas públicas (não é uma cópia literal). Releia antes do M1.

| Ação | Release mais recente vista | O que importa aqui |
| --- | --- | --- |
| [`actions/checkout@v7`](https://github.com/actions/checkout/releases) | v7.0.1 | v7 bloqueia checkout de PR de fork em `pull_request_target` e `workflow_run`, gatilhos que não usamos; roda em Node 24 |
| [`actions/setup-node@v7`](https://github.com/actions/setup-node/releases) | v7.2.0 | migrou para ESM; roda em Node 24; o cache do npm está declarado nos fluxos |
| [`actions/upload-pages-artifact@v5`](https://github.com/actions/upload-pages-artifact/releases) | v5.0.0 | adicionou `include-hidden-files`, que fica no padrão (`false`) |
| [`actions/deploy-pages@v5`](https://github.com/actions/deploy-pages/releases) | v5.0.1 | v5 passou a Node 24; v5.0.1 ajusta a espera pela publicação |

**Não verificado:** a versão mínima do runner exigida por `checkout@v7` (não aparece na página consultada) e a execução real das quatro ações neste repositório. As referências são tags de versão maior, que o autor da ação pode mover.
