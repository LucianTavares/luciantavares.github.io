# 003 — Idiomas (endereços e dicionários) e modelo de conteúdo dos apps

- **Date:** 2026-12-04
- **Status:** accepted (usuário, 2026-12-04)

## Contexto

O B1 publica só em PT-BR, mas o inglês (B4) precisa entrar sem retrabalho (AC28 a AC30). Endereços publicados no M1 não deveriam mudar depois. Há três apps com a mesma estrutura de página, textos, avisos de saúde, imagens e links legais que podem variar por idioma. Várias afirmações sobre os apps ainda não foram confirmadas (perguntas 4 a 7 e 9 a 13 da story), e nada fictício pode ir ao ar.

## Decisão

### Endereços por idioma

- PT-BR fica na raiz (`/`, `/apps/<slug>/`). Inglês ficará sob `/en/` (`/en/`, `/en/apps/<slug>/`).
- Mesmos `slug` e mesmos identificadores de seção (`#sobre`, `#apps`, …) nos dois idiomas.
- Cada idioma é pré-renderizado, com seu `<html lang>`, título, descrição e canônico. `hreflang` (com PT-BR como `x-default`) entra junto com o inglês.
- No B4 o seletor é um link para a página equivalente. Sem redirecionamento automático pelo idioma do navegador.
- No B1 a tabela de rotas já tem o campo de idioma, com apenas `pt-BR`. Nada em `/en/` é gerado e o seletor não aparece; o header reserva lugar para ele.
- O GitHub Pages serve uma única `404.html`. Ela é em PT-BR; no B4 passa a ter também o texto e o link em inglês.

### Dicionários

Objetos TypeScript tipados, sem biblioteca de i18n.

```
src/content/
  types.ts          contratos (SiteContent, AppContent, ImageContent, LegalLink)
  apps.ts           dados sem idioma de cada app
  links.ts          e-mail, LinkedIn, GitHub
  pt-BR/            site.ts, apps.ts
  en/               (B4)
```

- Todo texto visível e de acessibilidade (rótulos, `alt`, título, descrição, 404) vem do conteúdo do idioma. Componentes não têm texto fixo.
- O contrato é a fonte: faltar uma chave em um idioma é erro de tipo.
- Textos com variável são funções tipadas no próprio dicionário.
- O idioma vem da rota e chega aos componentes por um contexto do React.
- No B4, o cliente carrega só o dicionário do idioma da página (import dinâmico antes de hidratar).
- Verificação de AC28: um teste renderiza as páginas com um dicionário falso, em que todo texto é marcado, e falha se aparecer texto ou atributo de texto sem a marca (com lista curta de exceções).
- Ano do footer: o HTML leva o ano do build e o navegador o corrige depois da hidratação, sem divergência.

Endereços confirmados em AC16: `mailto:lucian.sistemas.sc@gmail.com`, `https://linkedin.com/in/lucian-silva`, `https://github.com/LucianTavares`.

### Modelo de conteúdo dos apps

- `AppId = 'com-deus' | 'movimentos-de-amor' | 'glicemia-facil'`; o `slug` é igual ao identificador.
- **Sem idioma** (`apps.ts`): identificador, cor de destaque (nome de token, ADR 004), se o app é da área de saúde e, quando confirmado, o endereço na Google Play.
- **Por idioma** (`Record<AppId, AppContent>`, obrigando os três): nome, resumo, título e descrição da página, funcionalidades, avisos, ícone, capturas e links legais (tipo, rótulo, endereço).
- Imagem: `{ src, width, height, alt }`, escolhida por idioma, para que capturas com texto possam ser trocadas.
- O que não foi confirmado é campo opcional **ausente**: a página não desenha o elemento. Nunca usar `#`, texto provisório ou valor inventado. Não há campos de nota, downloads ou depoimentos.
- Uma única página de detalhe recebe o `AppId`.
- Antes do M1, testes de completude exigem para cada app: ícone, capturas, aviso quando for da área de saúde e todos os links válidos.

## Alternativas consideradas

- **Troca de idioma no cliente, mesmo endereço.** Menos páginas e troca instantânea. Perdeu: buscadores veriam só o português, o visitante em inglês veria o português piscar e não haveria link para a versão em inglês.
- **Os dois idiomas com prefixo (`/pt/`, `/en/`).** Simétrico. Perdeu: a raiz viraria um redirecionamento, que no GitHub Pages só pode ser feito no navegador.
- **Slugs traduzidos.** Perdeu: os nomes dos apps são próprios; traduzir exigiria mapa de equivalência sem ganho.
- **`react-i18next` ou FormatJS.** Trariam plural, formatação e fluxo de tradução. Perdeu: dois idiomas, texto estático, um único autor; os tipos já garantem completude.
- **JSON ou Markdown por idioma.** Mais fácil para quem não programa. Perdeu: sem checagem de tipos sem passo extra; Markdown exigiria um interpretador.
- **CMS ou dados buscados da Google Play.** Perdeu: serviço e falha novos para três apps; a loja poderia publicar afirmação não revisada.

## Consequências

- Endereços do M1 permanecem; o B4 só acrescenta.
- Cada idioma novo duplica o número de páginas geradas.
- Mudar texto exige commit e publicação.
- Plural ou formatação complexa terá de ser feita à mão com `Intl`.
- A troca de idioma recarrega a página.
- Quem chega em inglês pela raiz vê português até usar o seletor.
- O layout precisa tolerar textos de tamanhos diferentes.

## Quando revisitar

- Terceiro idioma, tradutor externo ou muitas regras de plural.
- Quantidade de apps ou frequência de mudança de texto que justifique arquivos de conteúdo separados do código.
