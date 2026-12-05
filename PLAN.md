# luciantavares.github.io — plano

Fonte da verdade do estado atual. Histórico antigo em `docs/history.md`; decisões nos ADRs em `docs/architecture/decisions/`. Só o Tech Lead (ou o Conductor no modo lean) escreve aqui.

## Progresso do épico: repaginar o site em React

Peso do B1 aprovado em 2026-12-04; pesos de B2 a B5 conforme proposta da `story.md`. Crédito só para resultado aceito com a evidência exigida.

| Bloco | Peso | Crédito | Situação |
| --- | --- | --- | --- |
| B1 Base | 25 | 0 | em andamento (4 de 9 tarefas aprovadas) |
| B2 Home | 25 | 0 | não iniciado |
| B3 Páginas dos apps e M1 | 22 | 0 | não iniciado |
| B4 PT-BR/EN | 15 | 0 | não iniciado |
| B5 SEO e auditoria (M3) | 13 | 0 | não iniciado |
| **Total** | **100** | **0** | |

## Estado atual (3 a 5 linhas por bloco)

### Bloco B1 — Base do novo portfólio

- Mudou: T1 a T4 aprovadas (rotas e pré-renderização, CI e publicação preparada com guia, tokens e fontes) em `feat/b1-base`, nada commitado; o site no ar não mudou. Detalhes em `.beltcrew/work/B1/tasks.md`.
- Validação (2026-12-04): `npm run validate` ok na revisão (351 testes); `npm run build` real ok (C9, 5 páginas, fontes próprias, `app-ads.txt` idêntico).
- Pendências: S3 e S7 dependem de commit e push do usuário (PR para `redesign`); navegador e roteiro manual na T9 (textos novos já aprovados; leitura S39 no `preview`); corrigir frase de contraste no ADR 004; desvio `mkdir -p` da T2 registrado.
- Para o B3: `design/apps/` já tem 3 ícones e 5 capturas do Glicemia Fácil em baixa resolução; faltam capturas dos outros 2 apps; `story.md` e `block.md` ainda dizem que não há ícones nem prints.
- Próximo passo: T5 (componentes e ícones); nada vai para `main` no B1.

| Tarefa | Situação | Data | Validação |
| --- | --- | --- | --- |
| T1 Fundação e validação | concluída (aprovada) | 2026-12-04 | `validate` ok; `npm audit` 0; S2 coberto, S31 inicial |
| T2 Rotas, pré-renderização e artefato | concluída (aprovada) | 2026-12-04 | `validate` e build ok; S1 (local), S4, S5, S35 cobertos; S33 simulado; S28, S30 parciais |
| T3 CI, publicação preparada e guia | concluída (aprovada) | 2026-12-04 | `validate` ok; YAML revisados; S3, S7, S8 pendentes |
| T4 Tokens, fontes e base visual | concluída (aprovada) | 2026-12-04 | `validate` e build ok; S11 coberto; S27 parcial; navegador pendente |
| T5 Componentes e ícones | a fazer (pronta) | | |
| T6 Estrutura navegável | a fazer | | |
| T7 Menu do celular | a fazer | | |
| T8 Tema claro e escuro | a fazer | | |
| T9 Prova final | a fazer | | |
