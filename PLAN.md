# luciantavares.github.io — plano

Fonte da verdade do estado atual. Histórico antigo em `docs/history.md`; decisões nos ADRs em `docs/architecture/decisions/`. Só o Tech Lead (ou o Conductor no modo lean) escreve aqui.

## Progresso do épico: repaginar o site em React

Peso do B1 aprovado em 2026-12-04; pesos de B2 a B5 conforme proposta da `story.md`. Crédito só para resultado aceito com a evidência exigida.

| Bloco | Peso | Crédito | Situação |
| --- | --- | --- | --- |
| B1 Base | 25 | 25 | aceito e publicado; roteiro manual (C11) pendente |
| B2 Home | 25 | 25 | aceito e publicado |
| B3 Páginas dos apps e M1 | 22 | 22 | aceito; M1 publicado em 2026-12-06 |
| B4 PT-BR/EN | 15 | 15 | aceito e publicado |
| B5 SEO e auditoria (M3) | 13 | 13 | publicado; Lighthouse público 100 em 2026-12-06; prévia de compartilhamento (LinkedIn) pendente |
| **Total** | **100** | **100** | |

O usuário aceitou o resultado em 2026-12-06 ("ficou excelente"). B1 a B4 receberam crédito com as ressalvas da coluna Situação; B2 a B5 não tiveram revisão do Tech Lead nem relatório do QA (processo encurtado por decisão de 2026-12-05). B5 recebeu crédito em 2026-12-06, com o Lighthouse medido no endereço público.

## Estado atual (3 a 5 linhas por bloco)

### Apresentação automática do BeltCrew (fora do épico), 2026-12-27, em PR

- Mudou: o fluxo Deploy passa a baixar o PDF do `main` do BeltCrew e gerar os slides (diário às 06h, a cada push em `main` e manual); PDF novo com 18 páginas. Detalhes no guia de publicação.
- Validação: `validate` 760 testes (simulado em jsdom), build e `check-dist` ok; script executado nesta máquina com o PDF real. O passo no GitHub Actions ainda não rodou.
- Pendências: publicar; conferir no navegador e no celular. Próximo passo: o usuário faz o merge do PR.

### Apresentação do BeltCrew (fora do épico), publicada em 2026-12-07

- Mudou: a seção do BeltCrew cita LLM e multiagente, mostra a apresentação em 14 slides com setas e permite ver ou baixar o PDF; a Stack ganhou "LLM Agents" e "Multi-Agent Orchestration" (PT-BR e EN). PRs #6 e #7 mergeados (`d97d6e9`); decisões em `.beltcrew/work/beltcrew-apresentacao/decisions.md`.
- Validação: `validate` 755 testes (simulado em jsdom), build, `check-dist` e CI ok; setas conferidas em Chrome headless local e pelo usuário. No ar: deploy com sucesso; `/` e `/en/` com os 14 slides, PDF e `/app-ads.txt` respondendo (conferido por `curl`).
- Pendências: celular real (toque), tema claro, Safari, Firefox e Lighthouse da Home com os slides (o 100 de 2026-12-06 é anterior). Arrastar com o mouse não funciona (aceito). Se o PDF mudar, gerar as imagens de novo.
- Próximo passo: o usuário confere o site publicado no celular.

| Entrega | Situação | Data | Validação |
| --- | --- | --- | --- |
| Texto, tags e PDF (PR #6) | publicada | 2026-12-07 | `validate` (748), build e CI ok |
| Slides na página (PR #7) | publicada | 2026-12-07 | `validate` (755), build e CI ok; manual parcial |

### Blocos B2 a B5 e T9 — Redesign completo, publicado em 2026-12-06

- Mudou: o site novo está no ar em `luciantavares.github.io` (Home, 3 apps, PT-BR e `/en/`, SEO, Open Graph, sitemap e robots), publicado pelo GitHub Actions. Merge do PR #4 em `main` (`a03ff51`); tag `pre-redesign` em `bc65ab0` marca o site antigo.
- Validação: `validate` 746 testes (simulado em jsdom), build e `check-dist` ok, `npm audit` 0, Lighthouse 13.7.0 local 100 nas 4 categorias. No endereço público (2026-12-06, 5 páginas, celular e computador): 100 nas 4 categorias, CLS 0, TBT 0, LCP de 0,3 a 1,3 s. No ar (2026-12-06): Home, `/en/`, 3 apps, sitemap, robots, imagem de compartilhamento, 404 e redirecionamento sem barra conferidos por `curl`; `/app-ads.txt` idêntico e 3 páginas legais iguais ao antes.
- Pendências: prévia de compartilhamento (LinkedIn); roteiro manual (celular real, Safari, Firefox, teclado, leitor de tela, C11); rollback nunca exercitado. Detalhes em `.beltcrew/work/B1/final-report.md`.
- Próximo passo: o usuário faz o roteiro manual; depois, conferir a prévia no LinkedIn. `redesign` está encerrada (o guia manda usar branches curtas com PR para `main`).

### Bloco B1 — Base do novo portfólio

- Mudou: T1 a T8 aprovadas e publicadas (até `d7cbe0c`); o usuário aceitou as diferenças visuais do menu e pôs o botão de tema à direita dele.
- Validação (2026-12-05): `validate` ok (624 testes) e build real ok na T8.
- Pendências: C11 e roteiro manual da T9; desvio `mkdir -p` da T2. Detalhes em `.beltcrew/work/B1/tasks.md`.

| Tarefa | Situação | Data | Validação |
| --- | --- | --- | --- |
| T1 Fundação e validação | concluída (aprovada) | 2026-12-04 | `validate` ok; `npm audit` 0; S2 coberto, S31 inicial |
| T2 Rotas, pré-renderização e artefato | concluída (aprovada) | 2026-12-04 | `validate` e build ok; S1 (local), S4, S5, S35 cobertos; S33 simulado; S28, S30 parciais |
| T3 CI, publicação preparada e guia | concluída (aprovada) | 2026-12-04 | `validate` ok; CI #1 verde; S3, S7 cobertos (deploy só no M1); S8 pendente |
| T4 Tokens, fontes e base visual | concluída (aprovada) | 2026-12-04 | `validate` e build ok; S11 coberto; S27 parcial; navegador pendente |
| T5 Componentes e ícones | concluída (aprovada) | 2026-12-04 | `validate` ok (442); S9 simulado; S11 estendido; licença no build pendente |
| T6 Estrutura navegável | concluída (aprovada; `2893aab`) | 2026-12-04 | `validate` (521) e build ok; CI verde; S14, S16 simulados; S17 coberto; S28, S30 parciais; C11 sem resultado |
| T7 Menu do celular | concluída (aprovada; visual aceito; `2893aab`) | 2026-12-04 | `validate` (571) e build ok; CI verde; S15 simulado; S5, S28 estendidos; C11 sem resultado |
| T8 Tema claro e escuro | concluída (aprovada; sem commit; C11 pendente) | 2026-12-05 | `validate` (624) e build ok; S21, S22, S24, S33 simulados; S28, S30 estendidos |
| T9 Prova final | parcial (manual pendente) | 2026-12-05 | `validate` (746), build, audit 0, Lighthouse local 100; roteiro manual e relatório do QA pendentes |
