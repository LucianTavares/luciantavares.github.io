import type { AppId } from '../apps.ts';
import { icon, screenshots } from '../images.ts';
import { bibleLinks } from '../links.ts';
import type { AppContent } from '../types.ts';

const screenshotNote = 'Screenshots are in Portuguese.';

export const apps: Record<AppId, AppContent> = {
  'com-deus': {
    heading: 'Com Deus',
    title: 'Com Deus: prayers and Bible on Android | Lucian Tavares',
    description:
      'Com Deus: an Android app in Portuguese with prayers, Bible passages, themed messages, favorites and optional reminders.',
    category: 'Prayers and Bible',
    summary:
      'A daily spiritual companion in Portuguese, with prayers for each moment of the day, Bible passages, Bible reading and themed messages.',
    features: [
      { title: 'Daily prayers', text: 'Morning, midday, afternoon, night and gratitude.' },
      {
        title: 'Bible and passages',
        text: 'Reading by book and chapter, a shortcut to the Psalms, verse of the day and search.',
      },
      {
        title: 'Themed messages',
        text: 'Words of comfort for moments such as anxiety, hope and grief.',
      },
      {
        title: 'Favorites and sharing',
        text: 'Keep them in folders and share as text or as an image card.',
      },
      {
        title: 'Listen, remember and give thanks',
        text: 'Read aloud with the voice of your device, optional reminders and a gratitude journal.',
      },
      {
        title: 'Your data',
        text: 'No sign-up. What you save stays on your device. On Android, the app sends usage statistics, which you can turn off in the settings.',
      },
    ],
    credits: {
      text: 'Bible text shown in the screenshots: Biblica® Open Nova Bíblia Viva™ © 2007, 2010 Biblica, Inc., licensed under CC BY-SA 4.0.',
      links: [
        { label: 'CC BY-SA 4.0 license', href: bibleLinks.licenceEn },
        { label: 'Original work at open.bible', href: bibleLinks.source },
      ],
    },
    icon: icon('com-deus', 'Com Deus app icon'),
    screenshots: screenshots('com-deus', [
      'Com Deus home screen, with the verse of the day',
      'Passages and Psalms screen, with access to the Bible and filters by theme',
      'Reading Psalm 100',
      'Prayers screen, organized by moment of the day',
    ]),
    screenshotNote,
    legalLinks: [
      {
        kind: 'privacy',
        label: 'Privacy policy (in Portuguese)',
        href: '/com-deus-legal/',
        hrefLang: 'pt-BR',
      },
    ],
  },
  'movimentos-de-amor': {
    heading: 'Movimentos de Amor',
    title: 'Movimentos de Amor: baby movement log | Lucian Tavares',
    description:
      'Movimentos de Amor: an Android app for pregnant people to record their baby’s movements, with history and statistics.',
    category: 'Pregnancy',
    summary:
      'For expectant mothers to record the movements of the baby they notice, in counting sessions, with history and statistics.',
    features: [
      { title: 'One tap per movement', text: 'The first tap starts the session and the timer.' },
      {
        title: 'Session history',
        text: 'See the summary of the last session when you open the app and look up earlier ones.',
      },
      { title: 'Records over time', text: 'Follow 7 days, 30 days or a period of your choice.' },
      {
        title: 'Backup in your hands',
        text: 'Export a file and restore it whenever you want. The file is not encrypted: keep it safe.',
      },
      {
        title: 'No account',
        text: 'Records, the baby’s name and the due date stay on your device.',
      },
    ],
    warnings: [
      'Movimentos de Amor is not a medical device. It makes no diagnosis, does not tell whether the baby is well and does not replace medical advice or your obstetric team.',
      'If you notice your baby moving less, contact your health professional immediately.',
    ],
    icon: icon('movimentos-de-amor', 'Movimentos de Amor app icon'),
    screenshots: screenshots('movimentos-de-amor', [
      'One tap per movement: an active session with a timer and the record button',
      'Your last session: summary on the home screen',
      'Analysis: records per session over time',
      'Settings: pregnancy details, language and the option to help improve the app',
    ]),
    screenshotNote,
    legalLinks: [
      { kind: 'privacy', label: 'Privacy policy', href: '/movimentos-de-amor-legal/en/' },
      {
        kind: 'data-deletion',
        label: 'Data deletion (in Portuguese)',
        href: '/movimentos-de-amor-legal/exclusao-de-dados.html',
        hrefLang: 'pt-BR',
      },
    ],
  },
  'glicemia-facil': {
    heading: 'Glicemia Fácil',
    title: 'Glicemia Fácil: glucose diary on Android | Lucian Tavares',
    description:
      'Glicemia Fácil: an Android app to record glucose readings, set targets, see history and charts and create a PDF report.',
    category: 'Health',
    summary:
      'A log for everyday glucose readings, with targets per period, history, charts and a PDF report.',
    features: [
      {
        title: 'Readings by period',
        text: 'Write down the value in mg/dL, the time, the period of the day and notes.',
      },
      {
        title: 'Targets per period',
        text: 'Set the limits according to the guidance of the professional who follows you.',
      },
      {
        title: 'History and charts',
        text: 'Filter earlier readings and follow averages and distribution.',
      },
      {
        title: 'PDF report',
        text: 'Create a report with statistics and history to share at your appointment.',
      },
      { title: 'Reminders', text: 'Notifications per period, only if you turn them on.' },
      {
        title: 'Manual backup',
        text: 'Export and restore readings, targets and preferences. The file is not encrypted by default.',
      },
    ],
    warnings: [
      'Glicemia Fácil is a personal logging tool. It is not a medical device and does not replace medical guidance, diagnosis or follow-up.',
      'If in doubt, or before any decision about your health, talk to a professional.',
    ],
    icon: icon('glicemia-facil', 'Glicemia Fácil app icon'),
    screenshots: screenshots('glicemia-facil', [
      'Glucose diary, with the summary of the day and the reading periods',
      'New reading screen, with value, period and time of the record',
      'Optional setup of targets per period',
      'Guidance about the PDF report, reminders and manual backup',
    ]),
    screenshotNote: 'Screenshots are in Portuguese, with no readings recorded.',
    legalLinks: [
      {
        kind: 'privacy',
        label: 'Privacy policy (in Portuguese)',
        href: '/glicemia-facil-legal/',
        hrefLang: 'pt-BR',
      },
      {
        kind: 'data-deletion',
        label: 'Data deletion (in Portuguese)',
        href: '/glicemia-facil-legal/exclusao-de-dados.html',
        hrefLang: 'pt-BR',
      },
      {
        kind: 'account-deletion',
        label: 'Account deletion (in Portuguese)',
        href: '/glicemia-facil-legal/exclusao-de-conta.html',
        hrefLang: 'pt-BR',
      },
    ],
  },
};
