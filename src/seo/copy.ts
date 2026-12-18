import { KILL_TEAMS } from '../model/killTeams';

export const PAGE_TITLE = 'Free Printable Kill Team Datacards – DIY Generator and PDF Print';

export const META_DESCRIPTION =
  'Free DIY Kill Team datacards. Export a PDF and print cheap cards yourself, or take the file to a professional print shop. Runs in your browser.';

export const APP_NAME = 'Kill Team Datacard Print Generator';

export const BANNER_NAME = 'Kill Team Datacard Print';

export const BANNER_DESCRIPTION =
  'Make free Kill Team datacards and export a printable PDF for operatives, faction rules, ploys, and equipment. '
  + 'Cards are 63 × 88 mm, the standard size for card sleeves. '
  + 'This is a cheap DIY way to get cards for the table: print the PDF yourself at home, or take the file to a professional print shop. '
  + 'Print the PDF on A4 at 100% or actual size, not fit to page. '
  + 'Print double-sided and flip on the long edge so the backs line up with the fronts. '
  + 'Cardstock holds up better than plain paper. Cut along the hairline guides and put the cards in standard 63 × 88 mm sleeves. '
  + 'Black & White print draws the same cards for a cheaper home print.';

export const UNOFFICIAL = 'Unofficial fan tool, not affiliated with Games Workshop.';

export const SUPPORT_URL = 'https://paypal.me/hantick';
export const SUPPORT_PHRASE = 'buy me a coffee or beer';

/** Teams people often search for by name. The full list is still KILL_TEAMS. */
export const FEATURED_TEAMS = [
  'Angels of Death',
  'Deathwatch',
  'Celestian Insidiants',
  'Nemesis Claw',
  'Wrecka Krew',
  'Goremongers',
  'Raveners',
  'Murderwing',
  'Plague Marines',
  'Wolf Scouts',
  'XV26 Stealth Battlesuits',
  'Kommandos',
  'Kasrkin',
  'Legionaries',
  'Pathfinders',
  'Phobos Strike Team',
  'Death Korps',
] as const;

export const GUIDE = {
  shopTitle: 'Print at a professional print shop',
  shopBody:
    'Take the same A4 PDF to a copy shop or professional print shop. '
    + 'Ask for double-sided cardstock, printed at 100% or actual size, then cut the sheets. '
    + 'The file is nine 63 × 88 mm cards per A4 page, with cut guides, made for a copy shop. '
    + 'A print shop charges whatever that shop asks.',
  makeTitle: 'What this free Kill Team datacard generator makes',
  makeBody:
    'Operative data cards, the operative selection card, faction rules, strategy ploys, firefight ploys, '
    + 'and faction and universal equipment. You type or load the stats and rules. '
    + 'The generator is free and runs in your browser. It does not include official team files.',
  teamsTitle: 'Kill teams you can make printable cards for',
  teamsBody:
    'Make printable cards for any kill team, or type a homebrew name. '
    + `Often searched teams include ${FEATURED_TEAMS.join(', ')}. `
    + 'Choose a name below to fill the kill team field.',
  faqTitle: 'Kill Team datacard FAQ',
} as const;

export const FAQ = [
  {
    question: 'Is this Kill Team datacard generator free?',
    answer: 'Yes. There is no account and no payment. The tool runs in your browser. If you find it useful, you can buy me a coffee or beer.',
  },
  {
    question: 'Is this a cheap DIY alternative to bought datacards?',
    answer: 'Yes. You make the cards yourself and print them at home. That is the cheap DIY route. You can also take the PDF to a print shop.',
  },
  {
    question: 'How do I print Kill Team cards at home?',
    answer: 'Export the PDF, print A4 double-sided at actual size, flip on the long edge, cut the cards, and sleeve them.',
  },
  {
    question: 'Can I take the PDF to a professional print shop?',
    answer: 'Yes. Give the shop the A4 PDF and ask for double-sided cardstock at actual size. Then cut the cards.',
  },
  {
    question: 'What size are the cards?',
    answer: '63 × 88 mm, nine cards per A4 page. That is the standard size for card sleeves.',
  },
  {
    question: 'Does this include official Kill Team rules?',
    answer: 'No. You enter your team’s stats and rules, or load a JSON team file. Official rules belong to Games Workshop.',
  },
  {
    question: 'Can I make cards for any kill team?',
    answer: 'Yes. Pick a kill team from the list or type your own name, including a homebrew team.',
  },
  {
    question: 'Are my team files uploaded?',
    answer: 'No. Teams and images stay in this browser.',
  },
] as const;

export { KILL_TEAMS };
