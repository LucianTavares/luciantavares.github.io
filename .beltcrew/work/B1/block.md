## Bloco B1: Base do novo portfólio

**Modo:** full (confirmado pelo usuário em 2026-12-04). **Peso:** 25 de 100. **Situação:** aprovado pelo usuário em 2026-12-04, com `design/` versionada (a partir de `redesign`) e fora do site publicado; tarefas em `tasks.md`.
**Referências:** `story.md` (AC1 a AC30), `decisions.md`, ADRs 001 a 004 (aceitos em 2026-12-04).

**Valor:** o visitante ainda não vê mudança, mas o novo site ganha identidade visual, navegação e tema claro/escuro funcionando em computador e celular.
O dono do portfólio passa a ter uma base única, testável e pronta para as páginas e o inglês, sem retrabalho.
O que está no ar (site, `/app-ads.txt` e páginas legais) continua protegido: nada vai para `main` neste bloco.

### Entregas

| ID | Entrega (objetivo verificável) | Critérios | Depende de |
| --- | --- | --- | --- |
| B1.1 | **Fundação:** branches; projeto Vite + React + TypeScript com versões exatas; tabela de rotas, pré-renderização e `check-dist`; `app-ads.txt` em `public/`; `_config.yml` removido; `.gitignore` e `.nvmrc`; comandos de validação registrados em `.beltcrew/config.json` e `AGENTS.md` | AC1 a AC6, AC18, AC26 | aprovação do bloco |
| B1.2 | **Identidade visual:** tokens dos dois temas, fontes auto-hospedadas, ícones SVG, selo, botão, cartão e tipografia, contêiner de 1120px e ponto de quebra em 760px | AC6, AC8 a AC11, AC24, AC25 | B1.1 |
| B1.3 | **Estrutura navegável:** conteúdo em PT-BR separado por idioma; header, menu do celular e footer; Home com as cinco seções só com título; as 3 rotas de app só com o nome do app; "não encontrado"; título, descrição e canônico por rota | AC12 a AC18, AC23, AC26, AC28 a AC30 | B1.2 |
| B1.4 | **Tema:** escuro na primeira visita, botão de alternância, escolha salva, sem piscar, seguro sem armazenamento | AC19 a AC22 | B1.3 |
| B1.5 | **Publicação preparada e prova final:** `ci.yml` e `deploy.yml` (não acionado), guia de publicação e volta, build limpo, Lighthouse e roteiro manual | AC2, AC7, AC27 | B1.1 (fluxos e guia); B1.4 (prova final) |

### Estratégia de branches (ADR 002)

1. A partir de `main`, criar `redesign` (integração de B1 a B3).
2. A partir de `redesign`, criar `feat/b1-base`, onde todo o B1 é feito. Ao fechar, PR de `feat/b1-base` para `redesign`. O merge é decisão do usuário.
3. **Nada do B1 vai para `main`**: sem commit, merge, PR ou mudança nas configurações do Pages. Verificado pelo Conductor com `gh` em 2026-12-04: o Pages publica no modo antigo (branch `main`, raiz).
4. Os arquivos hoje sem rastreamento (`design/`, ADRs, `.beltcrew/work/B1/`) acompanham a troca de branch e **só podem ser commitados fora de `main`**.
5. `design/` é versionada a partir de `redesign` e fica fora do site: o artefato contém só `dist/`, o código não a importa, o Biome a ignora e o `check-dist` falha se ela aparecer. Ela continua visível no repositório, com os dados fictícios do mockup, se ele for público.
6. Se algo urgente precisar ir para `main`, é feito direto lá e trazido para `redesign` por merge. Se `design/` precisar ir para `main` antes do M1, entra no `exclude` do `_config.yml` no mesmo commit.

Verificado pelo Conductor com `gh`: não existe repositório chamado `apps`, `en` ou `assets` (sem conflito de endereço). Ícones e prints reais ainda não foram adicionados e **não são necessários no B1**.

### Critérios de aceite

Os AC1 a AC30 da `story.md`, com estas definições dos ADRs e das decisões:

- AC20: sempre escuro na primeira visita; a preferência do sistema é ignorada.
- AC24: as diferenças de cor em relação ao mockup são as da tabela do ADR 004.
- AC29: PT-BR na raiz; inglês futuro sob `/en/` (ADR 003). Nada em `/en/` é gerado agora.
- AC12, AC13 e AC18: as seções da Home e as 3 páginas de app existem só como esqueleto, sem afirmações sobre os apps.

### Fora do escopo

- Conteúdo das seções da Home (B2) e das páginas de detalhe (B3).
- Inglês e seletor PT/EN (B4).
- Open Graph, sitemap, `robots.txt`, dados estruturados e auditoria final (B5).
- Ícones e prints reais dos apps (B3).
- Publicar, levar qualquer coisa para `main`, mudar a origem do GitHub Pages, criar a tag `pre-redesign` ou o `deploy.yml` de passagem (tudo do M1).
- Páginas legais dos apps (outros repositórios), analytics, formulário, blog, domínio próprio, monitoramento de erros.
- Seção "Como foi construído / Arquitetura" e as perguntas 4 a 7 e 9 a 13 da story (antes de B2 e B3).
- Alterar permissões em `.claude/settings.json`.

### Cenários de teste

Meios: **Auto** (teste automatizado), **Real** (prova com o build real no ambiente indicado), **Manual** (roteiro executado pelo usuário, com prints conferidos pelo assistente). A última coluna é a visão de QA: o que a evidência prova e se a simulada basta no B1.

| ID | Cenário | AC | Como verificar | Evidência simulada basta? |
| --- | --- | --- | --- | --- |
| S1 | A partir do lockfile, instalação limpa e build terminam sem erros, rodam o `check-dist` e geram as 5 saídas da tabela de rotas, com os arquivos que elas referenciam | AC2 | Real (`npm ci` e `build` locais, Node 24; registrar versões e commit) | Não. Exige o build real. O build local pode depender de arquivo não commitado: a prova em cópia limpa é o S3 |
| S2 | `typecheck`, `lint` e `test` passam; `lint` não altera arquivos | AC2 | Auto (`npm run validate`) | Sim |
| S3 | O CI roda instalação, validação e build no PR para `redesign` e fica verde | AC2 | Real (GitHub Actions; depende de push do usuário) | Não. Sem push, fica pendente |
| S4 | `app-ads.txt` do artefato é idêntico, byte a byte, ao de `main` (hoje 58 bytes, sem quebra de linha no final) | AC3 | Auto (teste com o conteúdo esperado fixo, também aplicado ao `dist/` no build) | Sim no B1; a resposta no endereço público é provada no M1 |
| S5 | Falha de proteção: o `check-dist` reprova artefato com arquivo de gestão (inclusive `.claude/` e outros ocultos), `design/`, entrada `*-legal`, recurso externo (no HTML ou no CSS), imagem em base64 ou externa, `href` vazio ou `#`, rota ausente, sem conteúdo ou sem título, arquivo referenciado ausente, `app-ads.txt` alterado ou ausente | AC3 a AC6, AC16 | Auto (um caso negativo por regra, mais um artefato válido que passa) | Sim para as regras; o artefato real é coberto no S1 |
| S6 | A página carregada no `preview` não faz requisição a terceiros, não usa Tailwind CDN nem o script do mockup, e as três fontes carregam da própria origem (a fonte de reserva não passa despercebida) | AC6, AC8 | Real (aba de rede do navegador sobre o `preview`, em todas as rotas; roteiro do usuário) | Não. Exige o build real no navegador |
| S7 | `ci.yml` e `deploy.yml`: o deploy só roda em `main`, envia apenas `dist/`, com permissões mínimas; nenhum deploy é executado e `main` não muda | AC1, AC7 | Real (histórico do Actions, `origin/main` e configuração do Pages, consultados sem alterar; revisão dos YAML como apoio) | Não. Ler o YAML não prova; sem push, o CI fica pendente; o deploy em si só é provado no M1 |
| S8 | O guia de publicação e de volta cobre a ordem do M1, o rollback e os sinais de saúde do ADR 002 | AC7 | Manual (usuário lê e aceita) | Documento apenas: o rollback fica **não exercitado** até o M1 |
| S9 | Selo, botão, cartão e tipografia renderizam nas variações usadas, com papéis e nomes acessíveis corretos | AC9 | Auto | Sim |
| S10 | Visual dos dois temas confere com o design system: cores, três fontes, espaçamentos, raios e movimento | AC8 | Manual (comparação com o mockup no `preview`) | Não. A fidelidade visual depende do olhar do usuário |
| S11 | Pares texto/fundo declarados em `tokens.css` atingem 4,5:1 (texto) e 3:1 (texto grande e indicadores) nos dois temas; componentes não usam cores literais fora dos tokens | AC8, AC24 | Auto (teste lê os tokens e os estilos) | Sim para os pares declarados; o uso real é conferido no S29 (escuro) e no S36 (claro e estados) |
| S12 | Larguras 320, 360, 760, 761 e 1280px, nos dois temas: sem rolagem horizontal nem sobreposição; uma coluna até 760px; 1120px no máximo; header comporta o futuro seletor | AC10, AC30 | Manual (modo responsivo do navegador) | Emulação, declarada **simulada**; aparelho real no M1. O jsdom não calcula layout |
| S13 | Fontes bloqueadas ou lentas: o texto aparece com a fonte de reserva e continua legível | AC11 | Manual (bloqueio das fontes nas ferramentas do navegador) | Simulação de falha, declarada **simulada**; suficiente |
| S14 | Header com marca e 5 itens apontando para seções existentes; funcionam na Home e fora dela | AC12, AC13 | Auto (por rota, sobre o HTML renderizado) | Sim; header fixo ao rolar é conferido em S18 |
| S15 | Menu do celular: abre e fecha por teclado e clique, informa o estado, fecha ao escolher item e com Esc, sem perder o foco; itens fechados não recebem foco | AC14 | Auto (interação com `user-event`) | Sim para o comportamento; toque em aparelho real fica **pendente** até o M1 (no S18 é emulado) |
| S16 | Footer com os dois textos; ano do build corrigido no navegador na virada de ano ou de fuso, sem erro de hidratação | AC15 | Auto (relógio controlado) | Sim |
| S17 | Nenhum link vazio ou provisório; e-mail, LinkedIn e GitHub, na fonte de links e em todo link renderizado, usam exatamente os endereços do AC16; nenhum endereço ocupa os caminhos legais | AC5, AC16 | Auto | Sim. O esqueleto pode não renderizar esses links: o teste não pode passar só por ausência. Abrir os destinos reais fica para B2 e M1 |
| S18 | Percurso no navegador atual de computador e em largura de celular: header fixo, âncoras entre páginas, menu, tema e footer, sem erros no console (inclusive de hidratação) | AC12 a AC15, AC19 | Manual (roteiro no `preview`; registrar navegador e versão) | Não. Hidratação só aparece no build; celular emulado é declarado **simulado** |
| S19 | Abrir e recarregar direto cada endereço interno mostra a mesma página da navegação; endereço inexistente, inclusive com vários níveis, mostra "não encontrado" com estilos carregados, no mesmo layout, com volta à Home; registrar o que ocorre sem a barra final | AC17, AC18 | Real (`preview` local; roteiro do usuário) | **Simulada** em relação ao GitHub Pages (404 e barra final diferem); prova final no M1 |
| S20 | Com JavaScript desligado, cada rota entrega conteúdo principal e navegação utilizável, inclusive em largura de celular; fica escuro e sem botão de tema | AC26 | Manual (JavaScript desativado no `preview`) | Não. Precisa do navegador sobre o build; o HTML gerado também é coberto por S5 |
| S21 | Primeira visita, sem nada salvo e com o sistema em modo claro: tema escuro. O script embutido vem antes dos estilos no HTML gerado e usa a mesma chave e os mesmos valores do botão | AC20, AC21 | Auto (executa o script embutido; confere a ordem no modelo de HTML) | Sim; o HTML do build é conferido no S23 |
| S22 | Botão alterna em todas as páginas, com ícone, nome acessível, `color-scheme` e `theme-color` coerentes; escolha persiste ao navegar, recarregar e voltar pelo histórico (`pageshow`); várias trocas seguidas mantêm a última | AC19, AC21 | Auto | Sim para a lógica; persistência real no navegador em S23 |
| S23 | No build real, com tema claro salvo, recarregar com rede lenta, navegar, fechar e reabrir a aba e voltar/avançar mantém a escolha, sem piscar o tema errado | AC21 | Manual (`preview`, rede lenta simulada; gravar a tela ou usar os quadros da aba de desempenho) | Não. Mock não prova persistência nem ausência de piscada; um print isolado também não |
| S24 | Armazenamento indisponível (o próprio acesso, a leitura ou a escrita lançando erro), cheio, ou valor inválido salvo (vazio, `LIGHT`, outro texto): abre no escuro e o botão continua funcionando | AC22 | Auto | Declarada **simulada**; o bloqueio real no navegador é o S37; "cheio" fica só simulado |
| S25 | Uso só por teclado: pular para o conteúdo, ordem de foco, foco visível em header, menu e footer nos dois temas | AC23 | Manual | Não |
| S26 | Leitor de tela anuncia marcos, navegação, estado do menu e botão de tema; zoom de 200% sem perda de conteúdo | AC14, AC19, AC23 | Manual (por exemplo, Orca no Linux) | Não. Registrar leitor e navegador; sem leitor disponível, fica pendente |
| S27 | "Reduzir movimento" ativo: sem rolagem suave nem animações | AC25 | Auto (rolagem suave e animações só dentro de `no-preference`) e Manual (preferência do sistema ou emulação) | A leitura do CSS não basta sozinha; emulação aceita, declarada **simulada** |
| S28 | Nenhum texto visível ou de acessibilidade fora do dicionário (dicionário falso marcado, incluindo `404`, menu aberto e os dois estados do botão de tema); `lang="pt-BR"`; sem seletor e sem saída em `/en/`; título, descrição e canônico por rota, com caracteres especiais escapados no `<head>`; Home mantém título e descrição atuais; `404` com `noindex` e sem canônico | AC28 a AC30, AC17 | Auto | Sim |
| S29 | Lighthouse em celular e computador, na Home e em uma rota de app, nas 4 categorias, acima de 90, em janela sem extensões | AC24, AC27 | Real (build local; registrar versões e notas) | Prova do build local, não do Pages (repetir no M1). Mede só a primeira visita (tema escuro). Sem medição, AC27 fica **pendente** |
| S30 | Atualização a partir do site publicado: `/`, `#sobre`, `#trajetoria`, `#contato` e `/app-ads.txt` continuam existindo no novo artefato; título e descrição preservados; quem chega sem preferência salva vê o tema escuro | AC3, AC12, AC20 | Auto (valores esperados tirados do site em `main`) | Sim no B1; troca real sobre a versão publicada, com cache do Pages, no M1 |
| S31 | Dependências: só as dos ADRs, em versões exatas, e auditoria sem vulnerabilidade alta ou crítica sem tratamento | AC2 | Real (`npm audit` e conferência do `package.json` e do lockfile) | Não |
| S32 | Falha ou lentidão do JavaScript (arquivo bloqueado, ausente ou demorado, com tema claro salvo): conteúdo e navegação continuam utilizáveis, inclusive em largura de celular, e nenhum controle visível fica sem funcionar de forma permanente | AC14, AC19, AC26 | Manual (bloqueio do script e rede lenta nas ferramentas do navegador, sobre o `preview`) | Falha **simulada** sobre o build real; suficiente. S20 não cobre este caso, porque o script embutido continua rodando |
| S33 | O HTML pré-renderizado de cada rota hidrata sem divergência, inclusive a `404` aberta em endereço qualquer e com tema claro salvo | AC17, AC18, AC21 | Auto (renderiza no servidor e hidrata, falhando em erro recuperável) | **Simulada** (jsdom); confirmada no build real pelo S18 |
| S34 | Limites do menu e do header fixo: redimensionar entre 760 e 761px com o menu aberto; voltar pelo histórico após escolher item; tela baixa (celular deitado) alcança todos os itens; a âncora não deixa o título da seção escondido sob o header | AC12, AC14 | Manual (modo responsivo no `preview`) | Emulação, declarada **simulada** |
| S35 | Falha de build: erro na pré-renderização de uma rota ou violação do `check-dist` encerra com erro, sem build aparentemente bem-sucedido | AC2 | Auto (casos negativos conferindo o código de saída) e revisão do encadeamento do script `build` | Sim; o caminho de sucesso real é o S1 |
| S36 | Contraste no uso real do tema claro e nos estados de foco e ponteiro dos dois temas, em header, menu, footer, componentes e `404` | AC23, AC24 | Manual (verificador de contraste do navegador sobre o `preview`) | Não. Os testes de tokens não mostram qual par é de fato usado |
| S37 | Armazenamento realmente bloqueado no navegador (dados do site bloqueados para o endereço do `preview`): abre no escuro, o botão alterna na visita e não há erro no console | AC22 | Manual (registrar navegador, versão e configuração usada; desfazer ao final) | Não. O teste com mock (S24) não prova o comportamento do navegador |
| S38 | Segundo motor de navegador: percurso de S18 e S23 no Firefox atual | AC8, AC10, AC14, AC19, AC21 | Manual (registrar versão) | Não. Safari/iOS e Android em aparelho real ficam **pendentes** até o M1 |
| S39 | Nenhum dado fictício do mockup nem afirmação não confirmada aparece nas páginas esqueleto, no footer, na `404` ou nos metadados | AC12, AC18 | Manual (usuário lê todas as rotas no `preview`) | Não. A confirmação é do dono do site |
| S40 | Limites de texto: fonte padrão do navegador em 200% (além do zoom do S26) em 360 e 1280px, sem texto cortado nem sobreposto; o header tolera rótulos mais longos e a entrada do seletor | AC10, AC23, AC30 | Manual (preferência de fonte e edição temporária dos rótulos no inspetor) | Emulação, declarada **simulada** |

Roteiro do usuário no `preview`: além de S8, S10, S12, S13, S18, S20, S23 e S25 a S27, entram S6, S19, S32, S34 e S36 a S40. No fechamento, o QA também confere S33 e S35 (em `npm run validate`).

Não se aplica ao B1: feature flag, monitoramento de erros (não existe), dados de usuário para migrar (só a preferência de tema, nova) e idioma inglês.

### Validação

- Durante o bloco: testes direcionados por tarefa.
- Ao fechar: `npm run validate` completo (inclui S33 e S35), build limpo, S29 e S31 no build local, roteiro manual do usuário (S6, S8, S10, S12, S13, S18 a S20, S23, S25 a S27, S32, S34 e S36 a S40) e relatório do QA cenário a cenário.
- O B1 não fecha um marco: a prova em `luciantavares.github.io` fica para o M1. Evidência simulada é sempre declarada.

### Comandos que vão pedir aprovação

A aprovação do bloco **não** aprova os comandos. Cada um é mostrado com objetivo e efeito no momento de rodar; repetir ou alterar pede novo OK.

| # | Comando | Objetivo e efeito | Quando |
| --- | --- | --- | --- |
| C1 | `git switch -c redesign` (estando em `main`) | cria a branch de integração; os arquivos sem rastreamento acompanham | B1.1 |
| C2 | `git switch -c feat/b1-base` (estando em `redesign`) | cria a branch de trabalho do bloco | B1.1 |
| C3 | `mkdir -p public` e `git mv app-ads.txt public/app-ads.txt` | move o arquivo sem alterar o conteúdo | B1.1 |
| C4 | `git rm _config.yml` | remove a configuração do Jekyll na branch de trabalho | B1.1 |
| C5 | `npm install --save-exact react@19.3.1 react-dom@19.3.1 @fontsource-variable/playfair@5.3.0 @fontsource/poppins@5.3.0 @fontsource-variable/red-hat-mono@5.3.0` | baixa dependências da aplicação; cria `node_modules` e `package-lock.json` | B1.1 |
| C6 | `npm install --save-dev --save-exact vite@8.4.1 @vitejs/plugin-react@6.3.1 typescript@7.0.2 @types/react@19.3.3 @types/react-dom@19.3.0 @types/node@24.19.4 vitest@5.1.2 jsdom@31.0.1 @testing-library/react@16.3.3 @testing-library/dom@10.4.2 @testing-library/user-event@14.6.14 @biomejs/biome@2.6.10` | baixa ferramentas de desenvolvimento | B1.1 |
| C7 | `npm audit` | consulta o registro sobre vulnerabilidades; não altera arquivos (`audit fix` não está incluído) | B1.1 e fechamento |
| C8 | `npm ci` | reinstalação limpa pelo lockfile; apaga e recria `node_modules` | fechamento |
| C9 | `npm run build` | gera `dist/` e `.ssr/` (sobrescreve o conteúdo anterior) e roda o `check-dist` | várias vezes; cada execução pede OK |
| C10 | `npm run dev` | servidor local de desenvolvimento, aberto até ser encerrado | quando necessário |
| C11 | `npm run preview` | serve `dist/` em endereço local; encerrar o processo ao fim | B1.3 em diante |
| C12 | `npx lighthouse@<versão exata informada no pedido> <endereço do preview> --output=html --output-path=<pasta temporária>` (computador: acrescentar `--preset=desktop`) | baixa a ferramenta sem virar dependência e abre o Chrome local. Alternativa sem comando: o usuário roda o Lighthouse pelo Chrome DevTools | B1.5 |

Commits, pushes (`redesign`, `feat/b1-base`), PR para `redesign` e merge são do usuário; o assistente só faz se pedido.

**Atualização de configuração (incluída na aprovação do bloco, feita na B1.1 com as ferramentas de edição):**

- `.beltcrew/config.json`: `test` = `npm run test`, `typecheck` = `npm run typecheck`, `lint` = `npm run lint`, `validate` = `npm run validate`.
- `AGENTS.md`: listar esses quatro comandos como validação local sem aprovação (seção 2); registrar que `validate` roda antes do push (seção 3); apontar o guia de publicação e volta (seções 10 e 13). `build`, `dev`, `preview`, instalações e Lighthouse continuam pedindo aprovação.

### Pontos de parada

1. **Aprovação deste bloco**, incluindo a atualização de `config.json` e `AGENTS.md`.
2. **Cada comando** da tabela acima (instalação, build, servidor, Lighthouse, branches, movimentação e remoção).
3. Falha de instalação, build ou ferramenta que exija **trocar versão, adicionar dependência** ou mudar uma decisão dos ADRs.
4. `npm audit` com vulnerabilidade alta ou crítica.
5. **Lighthouse abaixo de 90** quando a correção mexer em arquitetura, fontes ou desenho (saídas previstas nos ADRs 001 e 004).
6. Ajuste de cor ou de visual além da tabela do ADR 004.
7. Qualquer texto que seja afirmação pública não confirmada.
8. Qualquer ação que toque `main`, as configurações do repositório ou publique algo: fora do bloco.
9. Commit, push, PR e merge: decisão do usuário.
10. Crescimento de escopo ou falha sem solução dentro do escopo.

### Volta atrás (rollback) e saúde

- **No B1 nada é publicado**, então o site no ar não precisa de rollback. Desistir do bloco é não fazer o merge em `redesign` e voltar para `main`; apagar branches ou arquivos pede aprovação.
- Antes de descartar `feat/b1-base`, preservar o que ainda não foi commitado (`design/`, ADRs e a pasta do bloco).
- Depois do merge em `redesign`, desfazer é reverter o PR nessa branch.
- Saúde no B1: validação e build verdes, CI verde se houver push, `origin/main` sem alteração e o site atual respondendo.
- A volta após a publicação (M1) está no ADR 002 e vai para o guia da B1.5; só será exercitada no M1.
