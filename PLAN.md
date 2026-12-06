# luciantavares.github.io — plano

Fonte da verdade do estado atual. Histórico antigo em `docs/history.md`; decisões nos ADRs em `docs/architecture/decisions/`. Só o Tech Lead (ou o Conductor no modo lean) escreve aqui.

## Progresso do épico: repaginar o site em React

Peso do B1 aprovado em 2026-12-04; pesos de B2 a B5 conforme proposta da `story.md`. Crédito só para resultado aceito com a evidência exigida.

| Bloco | Peso | Crédito | Situação |
| --- | --- | --- | --- |
| B1 Base | 25 | 0 | em andamento (8 de 9 tarefas aprovadas) |
| B2 Home | 25 | 0 | não iniciado |
| B3 Páginas dos apps e M1 | 22 | 0 | não iniciado |
| B4 PT-BR/EN | 15 | 0 | não iniciado |
| B5 SEO e auditoria (M3) | 13 | 0 | não iniciado |
| **Total** | **100** | **0** | |

## Estado atual (3 a 5 linhas por bloco)

### Bloco B1 — Base do novo portfólio

- Mudou: T1 a T8 aprovadas em `feat/b1-base` (T1 a T7 até `2893aab`, PR #2 para `redesign`; T8, tema claro e escuro, sem commit); o usuário aceitou as diferenças visuais do menu e pôs o botão de tema à direita dele; o site no ar não mudou.
- Validação (2026-12-05): `validate` ok (624 testes) e build real ok; CI verde até `2893aab`.
- Pendências: resultado do C11 (falha reabre a tarefa); roteiro manual, Lighthouse e prova final na T9; desvio `mkdir -p` da T2. Detalhes em `.beltcrew/work/B1/tasks.md`.
- Para o B3: `design/apps/` tem 3 ícones e 5 capturas do Glicemia Fácil em baixa resolução; faltam capturas dos outros 2 apps; definir quais apps levam aviso de saúde.
- Próximo passo: T9 (commit da T8 recomendado antes; cada comando pede aprovação); nada vai para `main` no B1.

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
| T9 Prova final | a fazer (próxima) | | |
