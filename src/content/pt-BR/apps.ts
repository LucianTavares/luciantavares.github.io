// Every statement comes from the documentation of each app or from its public privacy policy
// (sources listed in ".beltcrew/work/B1/final-report.md").
import type { AppId } from '../apps.ts';
import { icon, screenshots } from '../images.ts';
import { bibleLinks } from '../links.ts';
import type { AppContent } from '../types.ts';

export const apps: Record<AppId, AppContent> = {
  'com-deus': {
    heading: 'Com Deus',
    title: 'Com Deus: orações e Bíblia no Android | Lucian Tavares',
    description:
      'Com Deus: app Android com orações, passagens bíblicas, mensagens por tema, favoritos e lembretes opcionais.',
    category: 'Orações e Bíblia',
    summary:
      'Um companheiro espiritual diário, com orações por momento do dia, passagens bíblicas, leitura da Bíblia e mensagens por tema.',
    features: [
      { title: 'Orações do dia', text: 'Manhã, meio-dia, tarde, noite e gratidão.' },
      {
        title: 'Bíblia e passagens',
        text: 'Leitura por livro e capítulo, atalho para os Salmos, versículo do dia e busca.',
      },
      {
        title: 'Mensagens por tema',
        text: 'Palavras de acolhimento para momentos como ansiedade, esperança e luto.',
      },
      {
        title: 'Favoritos e compartilhamento',
        text: 'Guarde em pastas e compartilhe como texto ou como card em imagem.',
      },
      {
        title: 'Ouvir, lembrar e agradecer',
        text: 'Leitura em voz alta com a voz do aparelho, lembretes opcionais e diário de gratidão.',
      },
      {
        title: 'Seus dados',
        text: 'Sem cadastro. O que você salva fica no aparelho. No Android, o app envia estatísticas de uso, que podem ser desligadas nos Ajustes.',
      },
    ],
    credits: {
      text: 'Textos bíblicos exibidos nas telas: Biblica® Open Nova Bíblia Viva™ © 2007, 2010 Biblica, Inc., sob licença CC BY-SA 4.0.',
      links: [
        { label: 'Licença CC BY-SA 4.0', href: bibleLinks.licence },
        { label: 'Obra original em open.bible', href: bibleLinks.source, hrefLang: 'en' },
      ],
    },
    icon: icon('com-deus', 'Ícone do app Com Deus'),
    screenshots: screenshots('com-deus', [
      'Tela inicial do Com Deus, com o versículo do dia',
      'Tela de passagens e Salmos, com acesso à Bíblia e filtros por tema',
      'Leitura do Salmo 100',
      'Tela de orações, organizadas por momento do dia',
    ]),
    legalLinks: [{ kind: 'privacy', label: 'Política de Privacidade', href: '/com-deus-legal/' }],
  },
  'movimentos-de-amor': {
    heading: 'Movimentos de Amor',
    title: 'Movimentos de Amor: registro de movimentos do bebê | Lucian Tavares',
    description:
      'Movimentos de Amor: app Android para gestantes registrarem os movimentos do bebê, com histórico e estatísticas.',
    category: 'Gestação',
    summary:
      'Para gestantes registrarem os movimentos do bebê que percebem, em sessões de contagem, com histórico e estatísticas.',
    features: [
      { title: 'Um toque por movimento', text: 'O primeiro toque inicia a sessão e o cronômetro.' },
      {
        title: 'Histórico de sessões',
        text: 'Veja o resumo da última sessão ao abrir o app e consulte as anteriores.',
      },
      {
        title: 'Registros no tempo',
        text: 'Acompanhe 7 dias, 30 dias ou um período à sua escolha.',
      },
      {
        title: 'Backup nas suas mãos',
        text: 'Exporte um arquivo e restaure quando quiser. O arquivo não é criptografado: guarde com cuidado.',
      },
      {
        title: 'Sem conta',
        text: 'Registros, nome do bebê e data provável do parto ficam no seu aparelho.',
      },
    ],
    warnings: [
      'O Movimentos de Amor não é um dispositivo médico, não faz diagnóstico, não informa se o bebê está bem e não substitui a orientação médica nem a equipe obstétrica.',
      'Se notar redução dos movimentos do bebê, procure imediatamente o seu profissional de saúde.',
    ],
    icon: icon('movimentos-de-amor', 'Ícone do app Movimentos de Amor'),
    screenshots: screenshots('movimentos-de-amor', [
      'Um toque por movimento: sessão ativa com cronômetro e botão para registrar',
      'Sua última sessão: resumo na tela inicial',
      'Análises: registros por sessão ao longo do tempo',
      'Ajustes: dados da gestação, idioma e opção de ajudar a melhorar o app',
    ]),
    legalLinks: [
      { kind: 'privacy', label: 'Política de Privacidade', href: '/movimentos-de-amor-legal/' },
      {
        kind: 'data-deletion',
        label: 'Exclusão de dados',
        href: '/movimentos-de-amor-legal/exclusao-de-dados.html',
      },
    ],
  },
  'glicemia-facil': {
    heading: 'Glicemia Fácil',
    title: 'Glicemia Fácil: diário de glicemia no Android | Lucian Tavares',
    description:
      'Glicemia Fácil: app Android para registrar medições de glicose, definir metas, ver histórico e gráficos e gerar relatório em PDF.',
    category: 'Saúde',
    summary:
      'Registro de medições de glicose no dia a dia, com metas por período, histórico, gráficos e relatório em PDF.',
    features: [
      {
        title: 'Registro por período',
        text: 'Anote o valor em mg/dL, o horário, o período do dia e observações.',
      },
      {
        title: 'Metas por período',
        text: 'Configure os limites conforme a orientação do profissional que acompanha você.',
      },
      {
        title: 'Histórico e gráficos',
        text: 'Filtre as medições anteriores e acompanhe médias e distribuição.',
      },
      {
        title: 'Relatório em PDF',
        text: 'Gere um relatório com estatísticas e histórico para compartilhar na consulta.',
      },
      { title: 'Lembretes', text: 'Notificações por período, somente se você ativar.' },
      {
        title: 'Backup manual',
        text: 'Exporte e restaure medições, metas e preferências. O arquivo não é criptografado por padrão.',
      },
    ],
    warnings: [
      'O Glicemia Fácil é uma ferramenta de registro pessoal. Não é um dispositivo médico e não substitui orientação, diagnóstico ou acompanhamento médico.',
      'Em caso de dúvida ou decisão sobre a sua saúde, consulte um profissional.',
    ],
    icon: icon('glicemia-facil', 'Ícone do app Glicemia Fácil'),
    screenshots: screenshots('glicemia-facil', [
      'Diário de glicose, com o resumo do dia e os períodos de medição',
      'Tela de nova medição, com valor, período e momento do registro',
      'Configuração opcional de metas por período',
      'Orientação sobre relatório em PDF, lembretes e backup manual',
    ]),
    screenshotNote: 'Telas sem medições registradas.',
    legalLinks: [
      { kind: 'privacy', label: 'Política de Privacidade', href: '/glicemia-facil-legal/' },
      {
        kind: 'data-deletion',
        label: 'Exclusão de dados',
        href: '/glicemia-facil-legal/exclusao-de-dados.html',
      },
      {
        kind: 'account-deletion',
        label: 'Exclusão de conta',
        href: '/glicemia-facil-legal/exclusao-de-conta.html',
      },
    ],
  },
};
