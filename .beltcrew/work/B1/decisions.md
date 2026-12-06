# B1 — decisões do usuário (2026-12-04)

- Modo full.
- Primeira publicação (M1) ao fechar o B3, em português; inglês (B4) e SEO completo (B5) depois.
- No M1, o GitHub Pages passa a publicar via GitHub Actions. A mudança de origem ainda pede aprovação na hora.
- `design/` é versionada no git e excluída do site publicado.
- Na primeira visita o tema é sempre escuro; o visitante pode trocar e a escolha fica salva.
- O mockup está em `design/apps/stitch_lucian_tavares_portfolio_redesign/`. Ícones e prints reais ainda não foram adicionados.
- Perguntas 4 a 7 e 9 a 13 da story ficam para antes do B2 e do B3.
- Registro de 2026-12-05 (para o B3): com OK do usuário, 4 capturas reais do Com Deus (1080×2400) copiadas para `design/apps/comdeus/` e 4 artes da loja do Movimentos de Amor em retrato (1080×1920) para `design/apps/movimentos-de-amor/`. "Ana" na tela do Com Deus é nome de exemplo. Os textos bíblicos exibidos creditam Biblica Open Nova Bíblia Viva (CC BY-SA 4.0): a página deve repetir o crédito. Prints do Glicemia seguem em baixa resolução.
- Decisão do usuário (2026-12-04, revisão da T7): aceitas a lista do menu sobre a página, o ícone "fechar" com o menu aberto e os itens na cor secundária.
- Decisão do usuário (2026-12-04, antes da T8): o botão de tema fica à direita do botão de menu (ordem inversa à do mockup).
- Decisão do usuário (2026-12-04, antes da T7): favicon como monograma "LT" em SVG na cor de destaque do design, conferido por ele no navegador.
- Decisão do usuário (2026-12-04, antes da T7): o `check-dist` passa a exigir os 4 textos de licença e o aviso `@license` dos ícones no artefato; fazer junto com a T7.
- Decisão do usuário (2026-12-04): publicar também o texto da licença OFL-1.1 das fontes (Playfair, Poppins, Red Hat Mono) em `public/licenses/`.
- Decisão do usuário (2026-12-04, T5): manter o sublinhado do botão principal sob o ponteiro (ajuste visual além do ADR 004, aprovado).
- Decisão do usuário (2026-12-04, T5): incluir o texto completo da licença Apache 2.0 (ícones Material Symbols) no projeto e no site publicado.
- Registro de 2026-12-04: a pedido do usuário, commit `0a748c0` (T1 a T4), push de `redesign` e `feat/b1-base` e PR #2 para `redesign`. Evidência de S3 e S7, a registrar pelo QA: execução "CI #1" do PR concluída com sucesso (`npm ci`, `validate`, `build`; Node v24.22.3; 10 arquivos de teste); nenhuma execução de deploy; `origin/main` em `bc65ab0`; Pages ainda `legacy`, `main` `/`. `.claude/agent-memory/` ficou fora do commit.
- Confirmação do usuário (2026-12-04): os textos novos das rotas de app, da página "não encontrado" e o título visível da Home estão aprovados; os prints em `design/apps/glicemia-facil/` não têm dados reais. A leitura de todas as rotas no `preview` (S39) continua no roteiro do fim do bloco.
- Registro de 2026-12-04: ícones dos 3 apps e 5 capturas do Glicemia Fácil em baixa resolução (cerca de 267 x 823 px) foram adicionados em `design/apps/` (substitui a frase acima de que ainda não havia ícones e prints; não muda o B1).
