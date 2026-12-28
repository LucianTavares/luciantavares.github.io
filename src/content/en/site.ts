import type { SiteContent } from '../types.ts';
import { apps } from './apps.ts';

export const site: SiteContent = {
  lang: 'en',
  brand: 'LT / engenharia',
  skipLink: 'Skip to content',
  navigationLabel: 'Main navigation',
  menuLabel: 'Menu',
  themeLabels: {
    light: 'Switch to light theme',
    dark: 'Switch to dark theme',
  },
  languageSwitch: { lang: 'pt-BR', label: 'PT', name: 'PT: versão em português' },
  sections: {
    sobre: 'About',
    apps: 'Apps',
    opensource: 'Open Source',
    trajetoria: 'Career',
    contato: 'Contact',
  },
  footer: {
    signature: 'LT / engenharia · Santa Catarina, Brazil',
    copyright: (year) => `© ${year} Lucian Tavares`,
  },
  home: {
    title: 'Lucian Tavares | Backend Engineer',
    description:
      'Lucian Tavares, Backend Engineer specialized in Node.js, TypeScript, distributed systems and AWS.',
    eyebrow: 'Lucian Tavares · Santa Catarina, Brazil',
    heading: 'I turn complexity into reliable software.',
    highlight: 'reliable',
    intro:
      'I am Lucian Tavares, a backend developer focused on Node.js, TypeScript, distributed systems and products that need to be fast, observable and reliable.',
    appsCta: 'See my apps',
    contactCta: 'Talk to me',
    metricsLabel: 'Highlighted results',
    metrics: [
      { value: '80%', text: 'less time spent on log analysis, through automation.' },
      { value: '90%', text: 'faster setup of containerized environments.' },
      {
        value: '100k+',
        text: 'active users in a recent launch in the financial sector that I took part in.',
      },
    ],
    about: {
      index: '01 // About',
      title: 'Engineering with context.',
      paragraphs: [
        'I work at a company in the financial sector, on card solutions and distributed systems. I took part in a recent launch that reached more than 100 thousand active users, connecting architecture decisions to business results. I like investigating systems, automating what is repetitive and making the invisible observable.',
        'I also publish Android apps on Google Play and maintain BeltCrew, an open source project.',
      ],
    },
    apps: {
      index: '02 // Products',
      title: 'Apps published on Google Play',
      detailsLabel: 'View details',
      detailsName: (app) => `View details of ${app}`,
      storeLabel: 'Google Play',
      storeName: (app) => `Google Play: get ${app}`,
    },
    openSource: {
      index: '03 // Open Source',
      title: 'BeltCrew',
      badges: ['Open source', 'MIT'],
      paragraphs: [
        'BeltCrew is an open source harness for LLM coding agents. It orchestrates a multi-agent team (PO, Architect, Tech Lead, Dev and QA) with small, focused context, a specification approved before the code and independent verification with evidence.',
        'The scope of a block of work is approved once. The crew plans, splits it into tasks, implements, reviews and verifies, and nothing is reported as done without evidence.',
      ],
      flowLabel: 'Crew flow',
      flow: ['Product Owner', 'Architect', 'Tech Lead', 'Developer', 'QA'],
      flowNote: 'The Architect only joins for design decisions.',
      cta: 'See BeltCrew on GitHub',
      presentationCta: 'View presentation (PDF, in Portuguese)',
      downloadCta: 'Download presentation (PDF, in Portuguese)',
      deck: {
        title: 'BeltCrew in slides',
        note: 'Slides in Portuguese. Use the arrows to browse',
        previous: 'Previous slide',
        next: 'Next slide',
        position: (current, total) => `Slide ${current} of ${total}`,
      },
    },
    process: {
      index: '04 // Process',
      title: 'How I build',
      steps: [
        {
          title: 'Investigate',
          text: 'Understand the system and its context before writing code.',
        },
        {
          title: 'Agree on scope',
          text: 'Define what will be delivered and how each scenario will be verified.',
        },
        {
          title: 'Deliver with evidence',
          text: 'Work in blocks, automate what is repetitive and only call done what has been proven.',
        },
        {
          title: 'Observe and evolve',
          text: 'Make the invisible observable, to operate and improve what was delivered.',
        },
      ],
    },
    career: {
      index: '05 // Career',
      title: 'From complex problems to clear systems.',
      intro:
        'A path through development, education and operations. At every step, the same question: how to deliver more value with less friction?',
      roles: [
        {
          period: '2025 — now',
          company: 'AI/R',
          role: 'Mid Backend Developer',
          description: 'Microservices, credit cards, AWS SQS, OpenSearch and Databricks.',
        },
        {
          period: '2024 — 2025',
          company: 'Intime Sistemas',
          role: 'Software Developer',
          description: 'Automation, Docker, backups, Grafana and system integration.',
        },
        {
          period: '2022 — 2024',
          company: 'Full Cycle',
          role: 'Full stack developer',
          description: 'Technical support, DDD, Clean Architecture and knowledge sharing.',
        },
        {
          period: '2021 — 2022',
          company: 'TOOQ Data Retail',
          role: 'Junior Full Stack Developer',
          description: 'Retail solutions at scale, with React, Docker and MySQL.',
        },
      ],
    },
    stack: {
      index: '06 // Stack',
      title: 'My toolbox.',
      intro:
        'Technologies are means. The goal is to build sustainable software, easy to read in operation and with room to evolve.',
      listLabel: 'Technologies and skills',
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
        'Observability',
        'LLM Agents',
        'Multi-Agent Orchestration',
      ],
    },
    contact: {
      index: '07 // Contact',
      title: 'Shall we talk about the next system?',
      text: 'I am in Santa Catarina, Brazil.',
      emailLabel: 'E-mail',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
    },
  },
  appPage: {
    back: 'Back to the apps',
    storeButton: 'Get it on Google Play',
    gallery: { index: '01 // Gallery', title: 'App screens' },
    features: { index: '02 // Features', title: 'What you can do' },
    noticeTitle: 'Important notice',
    legalTitle: 'Privacy',
    creditsTitle: 'Credits',
  },
  notFound: {
    heading: 'Page not found',
    title: 'Page not found | Lucian Tavares',
    description: 'The page you were looking for was not found.',
    homeLink: 'Back to the home page',
  },
  apps,
};
