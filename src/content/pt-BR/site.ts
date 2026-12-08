// Metrics, trajectory, tools and contact use the wording of the previously published site.
import type { SiteContent } from '../types.ts';
import { apps } from './apps.ts';

export const site: SiteContent = {
  lang: 'pt-BR',
  brand: 'LT / engenharia',
  skipLink: 'Pular para o conteúdo',
  navigationLabel: 'Navegação principal',
  menuLabel: 'Menu',
  themeLabels: {
    light: 'Ativar tema claro',
    dark: 'Ativar tema escuro',
  },
  languageSwitch: { lang: 'en', label: 'EN', name: 'EN: English version' },
  sections: {
    sobre: 'Sobre',
    apps: 'Apps',
    opensource: 'Open Source',
    trajetoria: 'Trajetória',
    contato: 'Contato',
  },
  footer: {
    signature: 'LT / engenharia · Santa Catarina, Brasil',
    copyright: (year) => `© ${year} Lucian Tavares`,
  },
  home: {
    title: 'Lucian Tavares | Backend Engineer',
    description:
      'Lucian Tavares, Backend Engineer especializado em Node.js, TypeScript, sistemas distribuídos e AWS.',
    eyebrow: 'Lucian Tavares · Santa Catarina, Brasil',
    heading: 'Transformo complexidade em software confiável.',
    highlight: 'confiável.',
    intro:
      'Sou Lucian Tavares, desenvolvedor backend focado em Node.js, TypeScript, sistemas distribuídos e produtos que precisam ser rápidos, observáveis e confiáveis.',
    appsCta: 'Ver meus apps',
    contactCta: 'Falar comigo',
    metricsLabel: 'Resultados em destaque',
    metrics: [
      { value: '80%', text: 'menos tempo na análise de logs com automação.' },
      { value: '90%', text: 'mais rapidez no setup de ambientes containerizados.' },
      {
        value: '100 mil+',
        text: 'usuários ativos em um lançamento recente no setor financeiro, do qual participei.',
      },
    ],
    about: {
      index: '01 // Sobre',
      title: 'Engenharia com contexto.',
      paragraphs: [
        'Atuo em uma empresa do setor financeiro, trabalhando em soluções de cartões e sistemas distribuídos. Participei de um lançamento recente que alcançou mais de 100 mil usuários ativos, conectando decisões de arquitetura a resultados de negócio. Gosto de investigar sistemas, automatizar o que é repetitivo e tornar o invisível observável.',
        'Também publico apps para Android na Google Play e mantenho o BeltCrew, um projeto open source.',
      ],
    },
    apps: {
      index: '02 // Produtos',
      title: 'Apps publicados na Google Play',
      detailsLabel: 'Ver detalhes',
      detailsName: (app) => `Ver detalhes de ${app}`,
      storeLabel: 'Google Play',
      storeName: (app) => `Google Play: baixar ${app}`,
    },
    openSource: {
      index: '03 // Open Source',
      title: 'BeltCrew',
      badges: ['Open source', 'MIT'],
      paragraphs: [
        'BeltCrew é um harness open source para agentes de código com LLM. Ele orquestra um time multiagente (PO, Arquiteto, Tech Lead, Dev e QA) com contexto pequeno e focado, especificação aprovada antes do código e verificação independente com evidências.',
        'O escopo de um bloco de trabalho é aprovado uma vez. A equipe planeja, divide em tarefas, implementa, revisa e verifica, e nada é dado como concluído sem evidência.',
      ],
      flowLabel: 'Fluxo da equipe',
      flow: ['Product Owner', 'Architect', 'Tech Lead', 'Developer', 'QA'],
      flowNote: 'O Architect entra apenas em decisões de design.',
      cta: 'Ver o BeltCrew no GitHub',
      presentationCta: 'Ver apresentação (PDF)',
      downloadCta: 'Baixar apresentação (PDF)',
      deck: {
        title: 'Conheça o BeltCrew em slides',
        note: 'Use as setas para navegar',
        previous: 'Slide anterior',
        next: 'Próximo slide',
        position: (current, total) => `Slide ${current} de ${total}`,
        slides: [
          'Capa: Beltcrew, comece qualquer projeto com uma equipe de IA',
          'Assistente de código sozinho não é um time',
          'Uma equipe de IA pronta em qualquer projeto',
          'Cinco papéis, e quem escreve não é quem verifica',
          'Do pedido à produção, numa esteira',
          'O tamanho da equipe acompanha o tamanho do pedido',
          'Garantias aplicadas pela ferramenta, não só escritas',
          'Custo sob controle, sem tirar verificação',
          'Do zero à equipe pronta em três comandos',
          'O que o /beltcrew:init deixa no seu projeto',
          'Exemplo: uma tela de login, do pedido ao fechamento',
          'Funciona na sua stack e na sua ferramenta de IA',
          'Roadmap',
          'Comece com a equipe pronta',
        ],
      },
    },
    process: {
      index: '04 // Processo',
      title: 'Como eu construo',
      steps: [
        { title: 'Investigar', text: 'Entender o sistema e o contexto antes de escrever código.' },
        {
          title: 'Combinar o escopo',
          text: 'Definir o que será entregue e como cada cenário será verificado.',
        },
        {
          title: 'Entregar com evidência',
          text: 'Trabalhar em blocos, automatizar o que é repetitivo e só dar por concluído o que foi comprovado.',
        },
        {
          title: 'Observar e evoluir',
          text: 'Tornar o invisível observável para operar e melhorar o que foi entregue.',
        },
      ],
    },
    career: {
      index: '05 // Trajetória',
      title: 'De problemas complexos a sistemas claros.',
      intro:
        'Uma trajetória que passa por desenvolvimento, educação e operação. Em cada etapa, a mesma pergunta: como entregar mais valor com menos atrito?',
      roles: [
        {
          period: '2025 — agora',
          company: 'AI/R',
          role: 'Mid Backend Developer',
          description: 'Microserviços, cartões de crédito, AWS SQS, OpenSearch e Databricks.',
        },
        {
          period: '2024 — 2025',
          company: 'Intime Sistemas',
          role: 'Software Developer',
          description: 'Automação, Docker, backups, Grafana e integração entre sistemas.',
        },
        {
          period: '2022 — 2024',
          company: 'Full Cycle',
          role: 'Desenvolvedor full stack',
          description:
            'Suporte técnico, DDD, Clean Architecture e compartilhamento de conhecimento.',
        },
        {
          period: '2021 — 2022',
          company: 'TOOQ Data Retail',
          role: 'Desenvolvedor Full Stack Junior',
          description: 'Soluções para varejo em escala, com React, Docker e MySQL.',
        },
      ],
    },
    stack: {
      index: '06 // Stack',
      title: 'Minha caixa de ferramentas.',
      intro:
        'Tecnologias são meios. O objetivo é criar software sustentável, com boa leitura operacional e espaço para evoluir.',
      listLabel: 'Tecnologias e competências',
      items: [
        'Node.js',
        'TypeScript',
        'AWS SQS',
        'Docker',
        'OpenSearch',
        'Databricks',
        'PostgreSQL',
        'DynamoDB',
        'CI/CD',
        'DDD',
        'Observabilidade',
        'LLM Agents',
        'Multi-Agent Orchestration',
      ],
    },
    contact: {
      index: '07 // Contato',
      title: 'Vamos conversar sobre o próximo sistema?',
      text: 'Estou em Santa Catarina, Brasil.',
      emailLabel: 'E-mail',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
    },
  },
  appPage: {
    back: 'Voltar para os apps',
    storeButton: 'Baixar no Google Play',
    gallery: { index: '01 // Galeria', title: 'Telas do aplicativo' },
    features: { index: '02 // Funcionalidades', title: 'O que dá para fazer' },
    noticeTitle: 'Aviso importante',
    legalTitle: 'Privacidade',
    creditsTitle: 'Créditos',
  },
  notFound: {
    heading: 'Página não encontrada',
    title: 'Página não encontrada | Lucian Tavares',
    description: 'A página procurada não foi encontrada.',
    homeLink: 'Voltar para a página inicial',
    otherLanguage: { lang: 'en', text: 'Page not found.', homeLink: 'Go to the English home page' },
  },
  apps,
};
