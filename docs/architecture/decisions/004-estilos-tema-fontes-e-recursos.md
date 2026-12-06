# 004 — Estilos e tokens, tema, fontes, ícones, imagens e ponto de quebra

- **Date:** 2026-12-04
- **Status:** accepted (usuário, 2026-12-04)

## Contexto

Referências: `design/apps/stitch_lucian_tavares_portfolio_redesign/` (design system e dois HTML). O mockup usa Tailwind por CDN, classes duplicadas para claro e escuro, Google Fonts, fonte de ícones Material Symbols e imagens embutidas ou externas. O design system cita uma pasta `components/` que não existe.

O B1 exige estilos e fontes entregues pelo build (AC6), texto legível sem as fontes (AC11), contraste AA (AC24), respeito a "reduzir movimento" (AC25), largura máxima de 1120px e uma coluna no celular (AC10, AC14). O usuário decidiu: primeira visita sempre escura, troca persistida.

## Decisão

### Estilos e fonte dos tokens

- CSS puro: variáveis CSS globais e CSS Modules por componente (já nativos no Vite, sem dependência).
- `src/styles/tokens.css` é a **única fonte** de cores, tipografia, espaços, raios e movimento no código. O design system é a referência; a configuração Tailwind do mockup não é copiada.
- Nomes semânticos, sem prefixo de tema (`--color-surface`, `--color-on-surface`, `--color-accent-text`). Componentes não usam cores literais.
- Componentes selo, botão, cartão e tipografia são extraídos do HTML do mockup (AC9).

### Contraste (diferenças em relação ao mockup)

`--color-accent` (`#D97745`) fica para decoração (pontos, bordas). Texto usa tokens próprios. Razões calculadas pela fórmula WCAG 2.x, aproximadas:

| Uso | Mockup | Adotado |
| --- | --- | --- |
| Texto de destaque no claro (itálico do título, rótulos) sobre `#FFF8F6` | `#D97745`, 3,0:1 | `#994618`, 6,2:1 (5,0 sobre `#F1DFD8`) |
| Com Deus como texto no claro, sobre `#FFF1EB` | `#E6B87D`, 1,7:1 | `#7D5316`, 6,1:1 |
| Movimentos de Amor, idem | `#E8A0A6`, 1,9:1 | `#8F3F4B`, 6,4:1 |
| Glicemia Fácil, idem | `#5FD7E5`, 1,5:1 | `#006972`, 5,8:1 |
| Destaque no escuro sobre `#3D332E` | `#D97745`, 3,9:1 | `#FFB694`, 7,2:1. Correção de 2026-12-04: `#D97745` também reprova em `surface-bright` (cerca de 3,7:1) e `surface-variant` (cerca de 3,0:1), onde vale `#FFB694`; nas demais superfícies passa |
| Seleção de texto | branco sobre `#D97745`, 3,1:1 | par `primary` / `on-primary` do tema |

No tema escuro as cores dos apps são as do mockup. Foco visível usa a cor `primary` do tema. `#7D5316` e `#8F3F4B` são valores novos, no mesmo matiz. Um teste lê `tokens.css` e confere os pares texto/fundo declarados nos dois temas (4,5:1 para texto; 3:1 para texto grande e indicadores).

### Tema

- Escuro é o padrão em `:root`; claro em `:root[data-theme="light"]`; `color-scheme` e `theme-color` acompanham.
- Um script pequeno **embutido no `<head>`, antes dos estilos**, lê `localStorage['lt-theme']` dentro de `try/catch` e aplica `light` somente se for exatamente esse valor. Sem piscar (AC21) e com padrão seguro (AC22).
- `prefers-color-scheme` é ignorado (decisão do usuário).
- O botão altera o atributo e tenta salvar; falha ao salvar não impede a troca na visita.
- Ícone do botão é escolhido por CSS a partir do atributo (certo desde a primeira pintura); o nome acessível é sincronizado no React sem divergência de hidratação (por exemplo, `useSyncExternalStore`).
- Como cada página é um documento (ADR 001), reaplicar o tema salvo no evento `pageshow` quando a página voltar do cache de voltar/avançar.
- Sem JavaScript o site fica escuro e o botão não é oferecido.

### Movimento

Durações do design system como tokens. Rolagem suave e animações existem **apenas** dentro de `prefers-reduced-motion: no-preference` (AC25).

### Fontes

Auto-hospedadas pelos pacotes Fontsource 5.3.0 (licença OFL-1.1), importadas no build:

- `@fontsource-variable/playfair`: variações `opsz` normal e itálica, para manter o desenho óptico dos títulos (cerca de 110 KB e 129 KB no subconjunto latino).
- `@fontsource/poppins`: latino, pesos 400, 500 e 600.
- `@fontsource-variable/red-hat-mono`: peso variável.

`font-display: swap` e pilhas de reserva: `Georgia, serif`; `system-ui, sans-serif`; `ui-monospace, monospace` (AC11). Pré-carregamento ou fonte de reserva com métricas ajustadas só se o Lighthouse mostrar necessidade.

### Ícones

Cerca de uma dúzia de ícones Material Symbols usados no mockup, copiados como SVG para um componente `Icon` tipado, com aviso da licença Apache 2.0. Decorativos com `aria-hidden`; botões só com ícone têm nome acessível. Sem fonte de ícones e sem pacote.

### Imagens

- Arquivos reais em `src/assets/apps/<AppId>/` (capturas com texto em subpasta por idioma), importados pelo modelo de conteúdo (ADR 003), com nome com hash no build. `public/` fica para o que precisa de endereço fixo (`app-ads.txt`, favicon).
- Convertidas antes de versionar para WebP (ou SVG quando vetorial), em no máximo o dobro do tamanho exibido; capturas com meta de até cerca de 150 KB.
- `width`, `height` e `alt` obrigatórios; `loading="lazy"` abaixo da primeira dobra.
- Proibido: imagem em base64 ou de endereço externo (como no mockup). `design/` não é importada pelo código.

### Layout e ponto de quebra

- Contêiner com `max-width: 1120px`, centralizado, com 20 a 24px de margem lateral.
- **Um** ponto de quebra: celular é `@media (width <= 760px)`; acima disso, computador. Nele a navegação vira menu, as colunas empilham e a tipografia troca para os tamanhos móveis.
- Grades de cartões se ajustam pela largura disponível (`auto-fit`, `minmax`), sem novos pontos globais.
- O header com os 5 itens, tema e futuro seletor é conferido em 761px, além de 320, 360, 760 e 1280px.

## Alternativas consideradas

- **Tailwind 4 no build.** Levaria o mockup para o código com menos reescrita. Perdeu: mais dependências (com binário nativo) e classes longas no HTML; com variáveis semânticas, o CSS próprio atende o tamanho do site.
- **CSS-in-JS.** Perdeu: dependência e custo em execução, atrito com a pré-renderização.
- **Tokens em JSON ou TypeScript gerando o CSS.** Útil com várias plataformas. Perdeu: um passo de geração para um único consumidor.
- **Seguir o tema do sistema.** Perdeu: decisão do usuário.
- **Google Fonts por link.** Perdeu: terceiro em tempo de execução (privacidade, falha, latência).
- **Arquivos de fonte copiados à mão.** Zero pacotes. Perdeu: atualização, subconjuntos e licença manuais.
- **Playfair só com eixo de peso (cerca de 56 e 64 KB).** Mais leve. Perdeu por ora: fixa o tamanho óptico e pode mudar o desenho dos títulos.
- **Fonte de ícones Material Symbols.** Perdeu: arquivo grande e, se falhar, aparece o nome do ícone como texto.
- **Pacote de ícones (por exemplo, Lucide).** Perdeu: dependência para poucos ícones e estilo diferente do mockup.
- **Plugin de otimização de imagens.** Perdeu: dependência nativa para poucas imagens.
- **Pontos de quebra do Tailwind (768 e 1024px).** Perdeu: critérios do projeto usam 760px.

## Consequências

- Nenhum recurso externo em tempo de execução e poucas dependências.
- Portar o mockup no B2 e no B3 exige reescrever classes em CSS.
- O tema claro difere um pouco do mockup nos destaques.
- O script embutido é pequeno, mas fica fora da checagem de tipos: precisa de teste próprio e deve concordar com o código do botão (mesma chave e valores).
- O número 760px se repete nas consultas de mídia, porque variáveis CSS não funcionam nelas.
- Ícones e imagens novos dão trabalho manual.
- A Playfair é o recurso mais pesado e pode afetar a performance.

## Quando revisitar

- Lighthouse de Performance abaixo de 90 por fontes ou imagens (trocar para Playfair `wght`, pré-carregar, ou gerar tamanhos responsivos).
- Mais de cerca de 30 imagens (avaliar otimização no build).
- Muitos componentes repetindo os mesmos estilos (reavaliar Tailwind).
- Novo layout que exija um segundo ponto de quebra.
