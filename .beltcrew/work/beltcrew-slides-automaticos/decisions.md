# Decisões assumidas: apresentação automática do BeltCrew (2026-12-27)

Aprovado pelo usuário: atualizar uma vez por dia, sem revisão no site.

| Decisão | Por quê | Alternativa deixada de lado | Como reverter |
| --- | --- | --- | --- |
| Modo enxuto, feito pelo Conductor, sem subagentes | Mudança pequena em uma área | Developer + QA | Pedir verificação do QA |
| Geração no fluxo Deploy, sem commit de volta | Não exige permissão de escrita nem token | Fluxo que commita em `main` | Remover o passo do `deploy.yml` |
| Slides em PNG (1,6 MB, carregados sob demanda) em vez de WebP | Só exige `poppler-utils` | Instalar também o `cwebp` | Converter no script |
| Texto alternativo é o texto extraído de cada página, com `lang="pt-BR"` | Acompanha o PDF sozinho | Descrições escritas à mão em PT e EN | Reverter o commit |
| Endereço do PDF no site mantido | Não quebrar links já compartilhados | Usar o novo nome do arquivo | Trocar em `links.ts` e no script |
