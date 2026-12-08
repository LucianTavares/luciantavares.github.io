# Decisões assumidas: apresentação do BeltCrew (2026-12-07)

| Decisão | Por quê | Alternativa deixada de lado | Como reverter |
| --- | --- | --- | --- |
| Modo enxuto, feito pelo Conductor, sem subagentes nem QA separado | Mudança pequena em uma área; usuário aprovou implementar direto | Developer + QA | Pedir verificação do QA |
| PDF movido de `docs/` para `public/beltcrew/` | Só `public/` é publicado; o `check-dist` barra `docs` no artefato | Copiar no build | Mover o arquivo de volta |
| Substituído só o primeiro parágrafo da seção; grafia "BeltCrew" mantida | Mudança mínima e consistência do site | Reescrever os dois parágrafos | Editar `src/content/*/site.ts` |
| Em inglês, os links avisam que o PDF está em português | O PDF não tem versão em inglês | Não avisar | Editar `src/content/en/site.ts` |
| Tags novas no fim da lista de Stack, nos dois idiomas | É a lista de tecnologias do site | Selos na seção do BeltCrew | Remover os itens |
