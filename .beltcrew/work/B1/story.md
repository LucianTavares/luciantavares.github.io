# B1 — Base do novo portfólio (épico: repaginar o site)

Modo: full. Data: 2026-12-04.

## Visão do épico

O portfólio publicado passa a mostrar o trabalho atual (apps na Google Play, BeltCrew, trajetória e contato) com o novo design, em React, com tema claro/escuro, PT-BR/EN e boa descoberta em buscadores. Nada do mockup vira afirmação pública sem confirmação do dono do site.

### Referências

- `design/apps/stitch_lucian_tavares_portfolio_redesign/` (Home, detalhe do Glicemia Fácil e `lt_engenharia_design_system.md`). O pedido cita `design/stitch_...`; o caminho real é o de cima.
- O design system cita `components/` (badge, button, card, typography), que não existe. Os componentes serão extraídos do HTML.
- Os ícones e prints reais dos apps ainda não foram adicionados; hoje `design/apps/` só contém o mockup.

### Blocos

| Bloco | Entrega | Peso | Publica em `main`? |
| --- | --- | --- | --- |
| B1 | Base: build, tokens, tipografia, layout, header, footer, tema, preparo para i18n e para publicação | 25 | Não |
| B2 | Home com todas as seções do design, conteúdo confirmado e links reais | 25 | Não |
| B3 | Página de detalhe reutilizável para os 3 apps, avisos de saúde, ícones e prints reais; primeira publicação (M1) | 22 | Sim, ao fechar (M1) |
| B4 | PT-BR/EN completo, incluindo o seletor de idioma | 15 | Sim (M2) |
| B5 | SEO, Open Graph, sitemap, auditoria final de acessibilidade e performance | 13 | Sim (M3) |
| **Total** | | **100** | |

### Quando o novo site vai para `main`

- B1 a B3 ficam em uma branch de integração do redesign. O site atual continua no ar, sem alteração.
- **M1, ao fechar B3:** primeira publicação, somente se: Home e os 3 detalhes completos; nenhum link morto ou `#`; nenhum dado fictício ou afirmação não confirmada; ícones e prints reais; avisos de saúde; seletor PT/EN ausente (entra em B4); título e descrição por página; Lighthouse acima de 90 medido; `/app-ads.txt` e as 3 páginas legais respondendo; plano de volta ao site atual.
- Atenção: levar o código novo para `main` sem ajustar antes a forma de publicação do GitHub Pages pode quebrar o site. A ordem dos passos faz parte do release de M1 e as mudanças nas configurações do repositório são feitas ou aprovadas pelo usuário.
- Acessibilidade e performance são critério desde B1; B5 faz o acabamento e a auditoria, não o conserto tardio. Por isso B5 pesa menos.
- Se os ícones e prints não chegarem, B3 não fecha e M1 não acontece.

---

## História do B1 — Base

### 1. Valor

O visitante ainda não vê mudança no ar, mas o novo site passa a ter identidade visual, navegação e tema claro/escuro funcionando em computador e celular.
O dono do portfólio ganha uma base única, testável e pronta para receber as páginas e o segundo idioma sem retrabalho.
O que hoje funciona na publicação (site, `/app-ads.txt` e páginas legais dos apps) continua protegido.

### 2. Critérios de aceite

Construção e segurança do que está no ar

- AC1. O trabalho está em branch separada de `main`; o site publicado não muda durante o B1.
- AC2. O novo site, em React, é gerado por um processo de build documentado e reproduzível, que termina sem erros. Existem comandos de teste, checagem de tipos e lint, e eles passam.
- AC3. O resultado do build contém `/app-ads.txt` na raiz, com conteúdo idêntico ao atual.
- AC4. O resultado do build não contém arquivos de gestão do projeto nem o mockup (`AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `docs/`, `.beltcrew/`, `design/`).
- AC5. Nenhum endereço do novo site ocupa `/com-deus-legal/`, `/movimentos-de-amor-legal/` ou `/glicemia-facil-legal/`.
- AC6. A página não usa o Tailwind por CDN nem carrega o script do mockup; estilos e fontes são entregues pelo próprio build.
- AC7. Existe um modo documentado de publicar e de voltar à versão anterior, ainda não acionado.

Identidade visual e layout

- AC8. Cores, tipografia (Playfair, Poppins, Red Hat Mono), espaçamentos, raios e movimento seguem o design system nos dois temas.
- AC9. Existem os componentes de selo, botão, cartão e tipografia, extraídos do HTML do mockup, demonstráveis em uso ou em testes.
- AC10. O layout usa largura máxima de 1120px no computador e uma coluna no celular. Em 320px, 360px, 760px e 1280px não há rolagem horizontal nem sobreposição.
- AC11. Se as fontes não carregarem, o texto continua visível e legível.

Header e footer

- AC12. O header fica visível ao rolar, com a marca "LT / engenharia" (leva à Home) e os itens Sobre, Apps, Open Source, Trajetória e Contato. Cada item leva a uma seção existente na Home (no B1, a seção pode ter só o título; o conteúdo é do B2).
- AC13. Os mesmos itens funcionam a partir de uma página que não é a Home.
- AC14. Até 760px, a navegação vira menu que abre e fecha por toque e teclado, informa se está aberto, fecha ao escolher um item ou apertar Esc.
- AC15. O footer mostra "LT / engenharia · Santa Catarina, Brasil" e "© <ano> Lucian Tavares".
- AC16. Não existe nenhum link com destino `#` vazio ou provisório. Todo link de e-mail e perfis presente usa: `lucian.sistemas.sc@gmail.com`, `https://linkedin.com/in/lucian-silva`, `https://github.com/LucianTavares`.
- AC17. Um endereço inexistente mostra uma página de "não encontrado", no mesmo layout, com caminho de volta à Home.
- AC18. Abrir ou recarregar diretamente um endereço interno funciona do mesmo jeito que chegar nele pela navegação.

Tema claro e escuro

- AC19. O botão de tema alterna claro e escuro em todas as páginas e seu ícone e nome acessível refletem a ação.
- AC20. Na primeira visita o tema é escuro, como define o design system (sujeito à pergunta aberta 8).
- AC21. A escolha persiste ao recarregar e navegar, sem piscar o tema errado no carregamento.
- AC22. Com armazenamento do navegador bloqueado ou com valor inválido salvo, o site abre no tema padrão e o botão continua funcionando na visita.

Acessibilidade e performance (base)

- AC23. Todo o header, menu e footer são usáveis só por teclado, com foco visível e opção de pular para o conteúdo.
- AC24. Textos e controles atingem contraste WCAG AA nos dois temas. Onde o mockup não atingir (por exemplo, texto pequeno em `#D97745` no tema claro, cerca de 3:1), a cor é ajustada dentro da paleta e a diferença é registrada.
- AC25. Com "reduzir movimento" ativo no sistema, não há rolagem suave nem animações.
- AC26. O conteúdo principal e a navegação por links são legíveis no HTML entregue, mesmo antes de o JavaScript rodar.
- AC27. O Lighthouse (celular e computador) sobre o build local fica acima de 90 em Performance, Acessibilidade, Boas Práticas e SEO. Executar exige aprovação de comando; sem a medição, o critério fica declarado como pendente.

Preparo para o inglês (B4)

- AC28. Todo texto visível e todo texto de acessibilidade (rótulos, textos alternativos, título e descrição da página) vem de uma fonte de conteúdo separada por idioma, hoje só PT-BR.
- AC29. O idioma declarado da página é `pt-BR` e a forma de endereçar o inglês no futuro está decidida e registrada.
- AC30. O seletor PT/EN não aparece enquanto o inglês não existir. O layout do header comporta sua entrada.

O que B2 e B3 precisam respeitar para o i18n: nenhum texto fixo dentro dos componentes; dados de cada app (nome, resumo, funcionalidades, avisos, textos alternativos, links) em estrutura por idioma; imagens com texto (prints) substituíveis por idioma; links legais variáveis por idioma; layout tolerante a textos de tamanhos diferentes.

### 3. Fora do escopo

- Conteúdo das seções da Home (B2) e páginas de detalhe dos apps (B3).
- Tradução e seletor PT/EN funcionando (B4).
- Open Graph, sitemap, dados estruturados e auditoria final (B5). O B1 mantém ao menos título e descrição equivalentes aos do site atual.
- Ícones e prints dos apps (B3; o ícone na Home entra no B2 se já estiver disponível).
- Publicação em `main` e mudança nas configurações do GitHub Pages (M1, ao fechar B3).
- Alterar as páginas legais dos apps, que não fazem parte deste repositório.
- Analytics, formulário de contato, blog, domínio próprio: não foram pedidos.
- Seção "Como foi construído / Arquitetura" do mockup: depende de confirmação (B3).

### 4. Peso proposto

**25 de 100.** Concentra as decisões estruturais (build, renderização, rotas, publicação, i18n, estilos) que todos os outros blocos herdam, mas ainda não entrega valor visível ao visitante.

### 5. Perguntas abertas

Necessárias para o B1:

1. Publicação: concorda com a primeira publicação ao fechar B3, só em português, e inglês e SEO completo depois? Ou prefere publicar tudo de uma vez ao fim do B5?
2. Você autoriza, no momento do M1, mudar a origem do GitHub Pages para publicar o resultado do build (GitHub Actions)?
3. A pasta `design/` deve ser versionada no Git? Ela contém o mockup com dados fictícios e está sem rastreamento hoje; se for para `main` com a publicação atual, ficará acessível no site.
8. Tema na primeira visita: sempre escuro (design system) ou seguir a preferência do sistema do visitante?

Necessárias antes de B2 e B3:

4. Ícones e prints: quando entram em `design/apps/`? Dos 3 apps, ícone e telas. O mockup traz um ícone do Glicemia Fácil embutido e dois ícones em endereços externos; posso considerar algum deles oficial?
5. Política de privacidade: a página "Dados de segurança" do Google Play aponta para `https://luciantavares.github.io/glicemia-facil-legal/`, `/com-deus-legal/` e `/movimentos-de-amor-legal/`. Confirma o uso dessas URLs? Linkar também as páginas de exclusão de dados e conta?
6. Afirmações do Glicemia Fácil. A política publicada informa anúncios (AdMob) para quem não é Premium e assinatura Premium opcional com backup em nuvem e login Google. Isso contraria o tom do mockup ("100% offline", "O problema": planos pagos, anúncios, cadastro). Como descrever o app, o preço e o uso sem internet? A seção "O problema" fica, é reescrita ou sai?
7. Com Deus e Movimentos de Amor: o que pode ser afirmado sobre uso offline, anúncios e preço? Pela política, o Com Deus atual não exibe anúncios (até a 1.0.1 exibia) e a voz pode depender de internet; o Movimentos de Amor tem banner AdMob e guarda os registros no aparelho. Quais textos e funcionalidades entram nas páginas deles, que não têm mockup?
9. Home: confirma a nova chamada principal, o texto "alta disponibilidade / serviços resilientes", o parágrafo sobre apps fora do horário comercial e os 4 passos de "Como eu construo"? A frase "O que me move" e a chamada atual do site podem sair?
10. Métricas (80%, 90%, 100 mil+): mantêm o texto do site atual, em especial "participei de um lançamento no setor financeiro"?
11. BeltCrew: qual versão mostrar (mockup e README: v0.1; a configuração deste projeto indica 0.2.0) e qual descrição usar (o README o apresenta como "harness" aberto e independente de stack, com Claude Code como alvo principal)?
12. "Como foi construído / Arquitetura" (marcado "em breve"): remover por ora ou você fornece o conteúdo?
13. Nas páginas dos apps, citar "LAL Labs" (nome do desenvolvedor no Google Play) e o e-mail `suporte@glicemiafacil.app`?

## Fatos verificados em 2026-12-04

- Páginas legais e "Dados de segurança" do Google Play consultadas para os 3 apps; as páginas principais da loja vieram truncadas, então descrições, preços e capturas da loja não foram verificados.
- README público do BeltCrew: licença MIT, versão 0.1, papéis Product Owner, Architect (só em decisões de design), Tech Lead, Developer, QA.
