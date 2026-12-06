# Relatório final: redesign do portfólio (B2 a B5 e parte automatizável da T9)

Data: 2026-12-05. Branch `feat/b1-base` sobre `d7cbe0c`. **Nada foi commitado, enviado ou publicado.** O site no ar não mudou.

## O que foi entregue

- Para quem visita: Home com apresentação, métricas, sobre, os 3 apps, BeltCrew, como eu construo, trajetória, stack e contato, com links reais (nenhum `#`).
- Uma página de detalhe reutilizável para Com Deus, Movimentos de Amor e Glicemia Fácil: ícone, capturas, funcionalidades, botão do Google Play, links de privacidade (e exclusão de dados ou conta onde existe), aviso de saúde nos dois apps de saúde e crédito do texto bíblico no Com Deus. A seção "Como foi construído/Arquitetura" do mockup não existe.
- Português e inglês (inglês sob `/en/`), com seletor que leva à mesma página no outro idioma. A página "não encontrado" tem um bloco em inglês.
- Descoberta: título e descrição por página, canônico, `hreflang`, Open Graph e cartão do Twitter com imagem própria (1200×630), dados estruturados, `sitemap.xml` e `robots.txt`.
- Imagens em WebP no projeto (`src/assets/`) e imagens de compartilhamento em `public/og/`, convertidas com o Pillow já instalado. Nenhuma dependência npm nova; sem Tailwind CDN.
- O cabeçalho deixou de "pular" enquanto o site carrega, e as fontes do primeiro texto são pré-carregadas.

## Evidências

| O que | Resultado (2026-12-05) | Tipo |
| --- | --- | --- |
| `npm run validate` | Biome: "Checked 97 files. No fixes applied"; Vitest: 19 arquivos e **746 testes** passando | automatizado (jsdom, **simulado**) |
| `npm run build` | "Pre-rendered 11 files" (8 páginas, `404.html`, `sitemap.xml`, `robots.txt`) e `Artifact "dist" passed every check.` | build real, local |
| `npm audit` | `found 0 vulnerabilities` | real |
| `app-ads.txt` | igual byte a byte a `origin/main`, em `public/` e em `dist/` (`cmp`) | real |
| JavaScript gerado | 264.850 bytes (82.965 com gzip) | real |

### Lighthouse 13.7.0 (contra o `npm run preview` local, porta 4173)

| Página | Celular (Desempenho / Acessibilidade / Boas práticas / SEO) | Computador |
| --- | --- | --- |
| `/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/en/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/apps/com-deus/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/apps/glicemia-facil/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/en/apps/movimentos-de-amor/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Celular: FCP e LCP 0,8 s, TBT 0, CLS 0. Computador: 0,2 a 0,3 s, TBT 0, CLS 0. Em larguras emuladas de 320 px e 761 px, desempenho e acessibilidade 100, com as telas conferidas por captura. Na primeira medição o celular reprovava em desempenho (Home 78, Glicemia 84, por deslocamento de layout 0,55 e 0,32); foi corrigido e medido de novo.

Os relatórios ficaram em pasta temporária (`/tmp/claude-1001/s/582579026989/scratchpad/lh/`), que pode ser apagada numa reinicialização. Restam sugestões que não mexem na nota (entrega de imagens, JavaScript não usado, CSS que bloqueia a renderização). A medição é local: a prova no endereço público fica para a publicação.

## Textos públicos e fontes (para sua revisão)

O texto completo está em `src/content/pt-BR/` e `src/content/en/`. O inglês é tradução (inglês americano) do português.

### Home

| Texto | Fonte |
| --- | --- |
| Título "Transformo complexidade em software confiável.", apresentação e parágrafo "Atuo em uma empresa do setor financeiro..." | site atual (`origin/main`) |
| Métricas 80% (análise de logs), 90% (setup de ambientes containerizados), "100 mil+ ... do qual participei" | site atual; "do qual participei" acrescentado para manter o contexto de participação |
| Trajetória: AI/R (2025 a agora), Intime Sistemas (2024 a 2025), Full Cycle (2022 a 2024), TOOQ Data Retail (2021 a 2022), com cargos e descrições; título e introdução | site atual |
| Stack (título, introdução e 11 itens), "Vamos conversar sobre o próximo sistema?", "Estou em Santa Catarina, Brasil." | site atual |
| E-mail, LinkedIn, GitHub, BeltCrew, endereços da Google Play | informados por você |
| "Lucian Tavares · Santa Catarina, Brasil", "Ver meus apps", "Falar comigo", "Apps publicados na Google Play", "Engenharia com contexto." | site atual e mockup |
| **Texto novo:** "Também publico apps para Android na Google Play e mantenho o BeltCrew, um projeto open source." | escrito agora, a partir do seu pedido |
| **Texto novo, revisar com atenção:** os 4 passos de "Como eu construo" (Investigar; Combinar o escopo; Entregar com evidência; Observar e evoluir) | redigidos a partir de frases do site atual e do README do BeltCrew |
| BeltCrew: harness de engenharia com IA, aberto, independente de stack, equipe com papéis, escopo aprovado uma vez, nada concluído sem evidência, Architect só em decisões de design, licença MIT | [README público](https://github.com/LucianTavares/beltcrew). A versão foi omitida (o README e a configuração deste projeto divergem: 0.1 e 0.2.0) |
| Rótulos, títulos de página, descrições para busca, categorias (Orações e Bíblia, Gestação, Saúde) e textos alternativos das imagens | escritos agora |

### Apps

| App | O que o site afirma | Fonte |
| --- | --- | --- |
| Com Deus | orações por momento do dia; Bíblia por livro e capítulo, Salmos, versículo do dia, busca; mensagens por tema (ansiedade, esperança, luto); favoritos em pastas; compartilhar como texto ou card; voz do aparelho; lembretes opcionais; diário de gratidão | README e `PRODUCT.md` do projeto `comDeus-mobile` |
| Com Deus | sem cadastro; o que é salvo fica no aparelho; no Android envia estatísticas de uso, que podem ser desligadas | [política de privacidade](https://luciantavares.github.io/com-deus-legal/) (descreve a partir da versão 1.2.0: **confirme que ela está publicada**) |
| Com Deus | crédito "Biblica Open Nova Bíblia Viva © 2007, 2010 Biblica, Inc., CC BY-SA 4.0", com links da licença e de open.bible | registro em `decisions.md` e licença da obra |
| Movimentos de Amor | um toque inicia a sessão e o cronômetro; resumo e histórico; 7 dias, 30 dias ou período escolhido; backup exportável e não criptografado; sem conta; registros, nome do bebê e data provável no aparelho; avisos de saúde | `docs/PRODUCT.md` do projeto, artes da loja e [política de privacidade](https://luciantavares.github.io/movimentos-de-amor-legal/) |
| Glicemia Fácil | registro em mg/dL por período, com horário e observações; metas por período conforme orientação profissional; histórico, médias e distribuição; relatório em PDF; lembretes opcionais; backup manual não criptografado por padrão; não é dispositivo médico | README do projeto `glice`, as próprias telas e [política de privacidade](https://luciantavares.github.io/glicemia-facil-legal/) |

Links legais: os três de privacidade, `exclusao-de-dados.html` (Movimentos e Glicemia) e `exclusao-de-conta.html` (Glicemia). Todos os endereços legais, da Google Play e do BeltCrew responderam HTTP 200. Em inglês, só o Movimentos de Amor tem política em inglês; os demais links levam à versão em português, marcados "(in Portuguese)".

### Imagens

- Com Deus: capturas reais de `design/apps/comdeus/`. A tela mostra o nome "Ana" (exemplo já aceito por você) e o próprio app exibe um texto sobre funcionar sem internet: é conteúdo da captura, o site não afirma isso.
- Movimentos de Amor: artes da loja de `design/apps/movimentos-de-amor/`.
- Glicemia Fácil: capturas de emulador fora do repositório (arquivos `Screenshot_1792092679`, `1792587267`, `1792527042`, `1792527050`), olhadas uma a uma: sem anúncio, sem medições e sem dado pessoal ("Maria" é texto de exemplo do campo). A tela "sobre" desse emulador indicava 1.2.3 (build 16), e o `package.json` local indica 1.1.8: **confirme que as telas correspondem à versão publicada**.
- As páginas em inglês mostram capturas em português.

## O que foi omitido e por quê

| Omitido | Motivo |
| --- | --- |
| "funciona offline", "sem anúncios", "gratuito", planos pagos/Premium, "alta disponibilidade" | não confirmados |
| Seção "Como foi construído / Arquitetura" e seção "O problema" do mockup | pedido de remoção e conteúdo não confirmado |
| Título principal do mockup, "-80%", dados fictícios dos cartões (oração da manhã, 10 chutes, 98 mg/dL etc.), etiquetas de humor | fictícios ou não confirmados |
| `contato@luciantavares.dev`, `/in/luciantavares`, "v0.1", "LAL Labs", `suporte@glicemiafacil.app` | contatos ou marcas não confirmados |
| Frase "Arquitetura boa é aquela que deixa o time respirar" e "Feito com curiosidade e código" do site atual | não fazem parte do novo desenho; se quiser, voltam |
| Idiomas dos apps, notas, downloads e depoimentos | sem fonte confirmada |

**Atenção:** as políticas informam anúncios (Glicemia Fácil e Movimentos de Amor) e Premium opcional (Glicemia). O site não diz nada sobre anúncios ou preço, nem a favor nem contra.

## Desvios e escolhas técnicas

- O ADR 003 previa carregar só o dicionário do idioma da página (importação dinâmica). Os dois dicionários vão no mesmo pacote: mais simples, e o desempenho medido ficou em 100. Revisitar se entrar um terceiro idioma.
- O script inline do `index.html` agora marca `data-nav="pending"` enquanto o site carrega, para reservar o lugar dos botões; a marca sai se o JavaScript falhar ou após 8 s.
- A pré-renderização acrescenta `preload` das fontes do primeiro texto e grava `sitemap.xml` e `robots.txt`; o `check-dist` confere idioma de cada página, imagem de compartilhamento, sitemap e robots.
- Processo encurtado conforme sua decisão de 2026-12-05: um único Developer, sem revisão do Tech Lead nem relatório do QA para B2 a B5.

## O que continua manual ou pendente

- [ ] Revisar os textos acima (em especial "Como eu construo", os dados dos apps e o inglês).
- [ ] Olhar o `preview` no computador (Chrome e Firefox) e em aparelho real: menu, tema, troca de idioma, âncoras sob o cabeçalho, telas baixas, zoom e texto grande. Isso inclui o C11 que estava sem resultado no B1.
- [ ] Teclado e leitor de tela; preferência de movimento reduzido; sem JavaScript.
- [ ] Prévia de compartilhamento real (LinkedIn, WhatsApp) e teste de dados estruturados, só possíveis depois de publicado.
- [ ] Commit, push e PR (não foram pedidos nesta tarefa). `.claude/agent-memory/` aparece como não versionado e não deve entrar sem decisão sua.
- [ ] Publicação: merge em `main` e configuração do GitHub Pages, com sua confirmação, seguindo `docs/publicacao-e-rollback.md`. O rollback nunca foi exercitado.
- [ ] Depois de publicado: Lighthouse no endereço público, verificação de saúde, envio do sitemap ao Search Console (opcional).

## Release, volta atrás e saúde

- Para quem visita (quando publicar): tudo da seção "O que foi entregue" substitui a página única atual. Por baixo: React pré-renderizado, publicado por GitHub Actions.
- Volta atrás antes de publicar: descartar as mudanças não commitadas. Depois de publicar: reverter o merge em `main` (guia). Único dado gravado no navegador: a escolha de tema.
- Saúde: `validate` e `check-dist` verdes, fluxo Deploy verde e a tabela de verificação do guia.
