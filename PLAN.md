# luciantavares.github.io — plano

Fonte da verdade do estado atual. Histórico antigo em `docs/history.md`; decisões nos ADRs em `docs/architecture/decisions/`. Só o Tech Lead (ou o Conductor no modo lean) escreve aqui.

## Progresso do épico: repaginar o site em React

Peso do B1 aprovado em 2026-12-04; pesos de B2 a B5 conforme proposta da `story.md`. Crédito só para resultado aceito com a evidência exigida.

| Bloco | Peso | Crédito | Situação |
| --- | --- | --- | --- |
| B1 Base | 25 | 0 | T1 a T8 aprovadas; T9: parte automatizada feita, manual pendente |
| B2 Home | 25 | 0 | implementado; aguarda aceite |
| B3 Páginas dos apps e M1 | 22 | 0 | páginas implementadas; M1 (publicar) pendente |
| B4 PT-BR/EN | 15 | 0 | implementado; aguarda aceite |
| B5 SEO e auditoria (M3) | 13 | 0 | implementado e medido localmente; prova pública pendente |
| **Total** | **100** | **0** | |

## Estado atual (3 a 5 linhas por bloco)

### Blocos B2 a B5 e T9 — Redesign completo (feitos juntos em 2026-12-05)

- Mudou: Home completa, páginas dos 3 apps, PT-BR e inglês em `/en/`, SEO, Open Graph, sitemap e robots; em `feat/b1-base`, sem commit; o site no ar não mudou.
- Validação (2026-12-05): `validate` ok (746 testes, simulado em jsdom), build e `check-dist` ok, `npm audit` 0, Lighthouse 13.7.0 local 100 nas 4 categorias (5 páginas, celular e computador). Sem revisão do Tech Lead nem QA para B2 a B5.
- Pendências: sua revisão dos textos; roteiro manual (aparelhos reais, Firefox, teclado e leitor de tela, C11); publicação e rollback nunca exercitados. Detalhes em `.beltcrew/work/B1/final-report.md`.
- Próximo passo: revisar o relatório e o `preview`; commit e PR; publicar só com sua confirmação, pelo `docs/publicacao-e-rollback.md`.

### Bloco B1 — Base do novo portfólio

- Mudou: T1 a T8 aprovadas (até `d7cbe0c`); o usuário aceitou as diferenças visuais do menu e pôs o botão de tema à direita dele.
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
