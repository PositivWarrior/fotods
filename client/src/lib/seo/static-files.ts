// Build-time text files and HTML for crawlers that do not run JavaScript.
// Used by the Vite SEO plugin (vite.config.ts); covered by seo.test.ts.

import {
	BUSINESS,
	CATEGORY_META,
	DEFINITION,
	FAQ,
	OG_IMAGE,
	OG_IMAGE_HEIGHT,
	OG_IMAGE_WIDTH,
	OG_LOCALE,
	PAGES,
	SITE_NAME,
	absoluteUrl,
	categoryPath,
	publicPaths,
} from './site';
import { pricingPackages } from '../pricing';

export function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export function buildSitemapXml(paths: string[] = publicPaths()): string {
	const urls = paths
		.map((path) => `  <url>\n    <loc>${absoluteUrl(path)}</loc>\n  </url>`)
		.join('\n');
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export interface HeadTag {
	tag: string;
	attrs?: Record<string, string>;
	children?: string;
	injectTo: 'head' | 'body-prepend';
}

/**
 * Home-page head tags baked into index.html. Tags that differ per page carry
 * data-react-helmet so <PageSeo> (react-helmet) replaces them on each route.
 * Canonical and og:url are left to <PageSeo>, so the raw HTML never points
 * every route at the home page.
 */
export function buildHeadTags(siteJsonLd: string): HeadTag[] {
	const page = PAGES.home;
	const helmet = { 'data-react-helmet': 'true' };
	const meta = (attrs: Record<string, string>): HeadTag => ({
		tag: 'meta',
		attrs: { ...attrs, ...helmet },
		injectTo: 'head',
	});
	return [
		{ tag: 'title', children: escapeHtml(page.title), injectTo: 'head' },
		meta({ name: 'description', content: page.description }),
		meta({ name: 'robots', content: 'index, follow, max-image-preview:large' }),
		meta({ property: 'og:type', content: 'website' }),
		meta({ property: 'og:site_name', content: SITE_NAME }),
		meta({ property: 'og:locale', content: OG_LOCALE }),
		meta({ property: 'og:title', content: page.title }),
		meta({ property: 'og:description', content: page.description }),
		meta({ property: 'og:image', content: OG_IMAGE }),
		meta({ property: 'og:image:width', content: String(OG_IMAGE_WIDTH) }),
		meta({ property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) }),
		meta({ name: 'twitter:card', content: 'summary_large_image' }),
		meta({ name: 'twitter:title', content: page.title }),
		meta({ name: 'twitter:description', content: page.description }),
		meta({ name: 'twitter:image', content: OG_IMAGE }),
		{
			tag: 'script',
			attrs: { type: 'application/ld+json' },
			children: siteJsonLd,
			injectTo: 'head',
		},
		{ tag: 'noscript', children: buildNoscriptBody(), injectTo: 'body-prepend' },
	];
}

/** /llms.txt in the llmstxt.org format. */
export function buildLlmsTxt(): string {
	const packages = pricingPackages
		.filter((p) => p.category === 'Eiendomsfotografering')
		.map((p) => `${p.name} ${p.price}`)
		.join(', ');
	const categoryLinks = CATEGORY_META.map(
		(c) => `- [${c.title.split(' | ')[0]}](${absoluteUrl(categoryPath(c.slug))}): ${c.description}`,
	);
	const faq = FAQ.map((item) => `- **${item.question}** ${item.answer}`);

	return [
		`# ${SITE_NAME} – ${BUSINESS.photographer}`,
		'',
		`> ${DEFINITION}`,
		'',
		`Adresse: ${BUSINESS.streetAddress}, ${BUSINESS.postalCode} ${BUSINESS.addressLocality}. E-post: ${BUSINESS.email}. Telefon: ${BUSINESS.telephone}. Pakker for eiendomsfotografering: ${packages} (inkl. mva).`,
		'',
		'## Sider',
		'',
		`- [${PAGES.home.label}](${absoluteUrl(PAGES.home.path)}): ${PAGES.home.description}`,
		`- [${PAGES.portfolio.label}](${absoluteUrl(PAGES.portfolio.path)}): ${PAGES.portfolio.description}`,
		`- [${PAGES.priser.label}](${absoluteUrl(PAGES.priser.path)}): ${PAGES.priser.description}`,
		`- [${PAGES.about.label}](${absoluteUrl(PAGES.about.path)}): ${PAGES.about.description}`,
		`- [${PAGES.contact.label}](${absoluteUrl(PAGES.contact.path)}): ${PAGES.contact.description}`,
		'',
		'## Portefølje',
		'',
		...categoryLinks,
		'',
		'## Ofte stilte spørsmål',
		'',
		...faq,
		'',
	].join('\n');
}

/**
 * Text fallback for crawlers without JavaScript. Injected inside <noscript>,
 * so visitors with JavaScript never see it.
 */
export function buildNoscriptBody(): string {
	const nav = [
		PAGES.home,
		PAGES.portfolio,
		PAGES.priser,
		PAGES.about,
		PAGES.contact,
	]
		.map((p) => `<li><a href="${p.path}">${escapeHtml(p.label)}</a></li>`)
		.join('');
	const categories = CATEGORY_META.map(
		(c) =>
			`<li><a href="${categoryPath(c.slug)}">${escapeHtml(c.title.split(' | ')[0])}</a></li>`,
	).join('');
	const faq = FAQ.map(
		(item) => `<h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p>`,
	).join('');

	return [
		`<h1>${escapeHtml(BUSINESS.photographer)} – ${escapeHtml(BUSINESS.jobTitle.toLowerCase())} i ${escapeHtml(BUSINESS.addressLocality)}</h1>`,
		`<p>${escapeHtml(DEFINITION)}</p>`,
		`<nav aria-label="Hovedmeny"><ul>${nav}</ul></nav>`,
		`<h2>Portefølje</h2><ul>${categories}</ul>`,
		`<h2>Ofte stilte spørsmål</h2>${faq}`,
		`<h2>Kontakt</h2><p>${escapeHtml(`${BUSINESS.streetAddress}, ${BUSINESS.postalCode} ${BUSINESS.addressLocality}`)}<br>`,
		`<a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a><br>`,
		`<a href="tel:${BUSINESS.telephone.replace(/\s/g, '')}">${escapeHtml(BUSINESS.telephone)}</a></p>`,
	].join('\n');
}
