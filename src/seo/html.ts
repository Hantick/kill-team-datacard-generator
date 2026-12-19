import {
  APP_NAME, BANNER_DESCRIPTION, BANNER_NAME, FAQ, GUIDE, KILL_TEAMS, META_DESCRIPTION, PAGE_TITLE,
  SUPPORT_PHRASE, SUPPORT_URL, UNOFFICIAL,
} from './copy';
import {
  SHARE_IMAGE_ALT, SHARE_IMAGE_HEIGHT, SHARE_IMAGE_PATH, SHARE_IMAGE_WIDTH, SITE_URL,
} from './site';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const absoluteUrl = (path = '') => {
  if (!SITE_URL) return '';
  const base = SITE_URL.endsWith('/') ? SITE_URL : `${SITE_URL}/`;
  return path ? new URL(path, base).href : base;
};

/** Head tags social previews and crawlers read before JavaScript runs. */
export function seoHeadTags() {
  const url = absoluteUrl();
  const tags = [
    `<meta name="description" content="${escapeHtml(META_DESCRIPTION)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<meta property="og:title" content="${escapeHtml(PAGE_TITLE)}" />`,
    `<meta property="og:description" content="${escapeHtml(META_DESCRIPTION)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(PAGE_TITLE)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(META_DESCRIPTION)}" />`,
    `<link rel="icon" href="./favicon.svg" type="image/svg+xml" />`,
  ];
  if (url) {
    const image = absoluteUrl(SHARE_IMAGE_PATH);
    tags.push(`<link rel="canonical" href="${escapeHtml(url)}" />`);
    tags.push(`<meta property="og:url" content="${escapeHtml(url)}" />`);
    tags.push(`<meta property="og:image" content="${escapeHtml(image)}" />`);
    tags.push(`<meta property="og:image:secure_url" content="${escapeHtml(image)}" />`);
    tags.push(`<meta property="og:image:type" content="image/jpeg" />`);
    tags.push(`<meta property="og:image:width" content="${SHARE_IMAGE_WIDTH}" />`);
    tags.push(`<meta property="og:image:height" content="${SHARE_IMAGE_HEIGHT}" />`);
    tags.push(`<meta property="og:image:alt" content="${escapeHtml(SHARE_IMAGE_ALT)}" />`);
    tags.push(`<meta name="twitter:image" content="${escapeHtml(image)}" />`);
    tags.push(`<meta name="twitter:image:alt" content="${escapeHtml(SHARE_IMAGE_ALT)}" />`);
  }
  tags.push(`<script type="application/ld+json">${jsonLd()}</script>`);
  return tags.join('\n    ');
}

function jsonLd() {
  const url = absoluteUrl();
  const app: Record<string, unknown> = {
    '@type': 'WebApplication',
    name: APP_NAME,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: META_DESCRIPTION,
    isAccessibleForFree: true,
  };
  if (url) {
    app.url = url;
    app.image = absoluteUrl(SHARE_IMAGE_PATH);
  }
  const faq = {
    '@type': 'FAQPage',
    mainEntity: FAQ.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [app, faq] }).replace(/</g, '\\u003c');
}

function faqAnswerHtml(answer: string) {
  if (!answer.includes(SUPPORT_PHRASE)) return escapeHtml(answer);
  const [before, after] = answer.split(SUPPORT_PHRASE);
  return `${escapeHtml(before)}<a href="${escapeHtml(SUPPORT_URL)}">${escapeHtml(SUPPORT_PHRASE)}</a>${escapeHtml(after)}`;
}

/** Crawlable page text. React replaces this once the editor mounts. */
export function seoFallbackHtml() {
  const teams = KILL_TEAMS.map((team) => `<li>${escapeHtml(team)}</li>`).join('');
  const faq = FAQ.map(({ question, answer }) =>
    `<div><dt>${escapeHtml(question)}</dt><dd>${faqAnswerHtml(answer)}</dd></div>`).join('');
  return `
    <header>
      <h1>${escapeHtml(BANNER_NAME)} Generator</h1>
      <p>${escapeHtml(BANNER_DESCRIPTION)}</p>
      <p>${escapeHtml(UNOFFICIAL)}</p>
      <details>
        <summary>${escapeHtml(GUIDE.faqTitle)}</summary>
        <dl>${faq}</dl>
      </details>
    </header>
    <main>
      <section>
        <h2>${escapeHtml(GUIDE.shopTitle)}</h2>
        <p>${escapeHtml(GUIDE.shopBody)}</p>
      </section>
      <section>
        <h2>${escapeHtml(GUIDE.makeTitle)}</h2>
        <p>${escapeHtml(GUIDE.makeBody)}</p>
      </section>
      <section>
        <h2>${escapeHtml(GUIDE.teamsTitle)}</h2>
        <p>${escapeHtml(GUIDE.teamsBody)}</p>
        <ul>${teams}</ul>
      </section>
    </main>`;
}

export function robotsTxt() {
  const sitemap = absoluteUrl('sitemap.xml');
  return sitemap
    ? `User-agent: *\nAllow: /\nSitemap: ${sitemap}\n`
    : 'User-agent: *\nAllow: /\n';
}

export function sitemapXml() {
  const url = absoluteUrl();
  const entry = url ? `  <url><loc>${escapeHtml(url)}</loc></url>\n` : '';
  return `<?xml version="1.0" encoding="UTF-8"?>\n`
    + `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + entry
    + `</urlset>\n`;
}
