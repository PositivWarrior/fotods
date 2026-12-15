import { describe, expect, test } from '@jest/globals';
import { CATEGORY_META, FAQ, PAGES, publicPaths } from './site';
import {
	faqPage,
	imageGallery,
	priceCatalog,
	serializeJsonLd,
	siteGraph,
} from './structured-data';
import {
	buildHeadTags,
	buildLlmsTxt,
	buildNoscriptBody,
	buildSitemapXml,
	escapeHtml,
	NOT_FOUND_HEAD,
	routeHeads,
	routeHtml,
	routeHtmlFile,
} from './static-files';
import { isMeaningfulText, photoAlt } from './photo-alt';

const wordCount = (text: string) => text.trim().split(/\s+/).length;

const allMeta = [
	...Object.values(PAGES).map((p) => ({ id: p.path, title: p.title, description: p.description })),
	...CATEGORY_META.map((c) => ({ id: c.slug, title: c.title, description: c.description })),
];

describe('page meta', () => {
	test.each(allMeta)('title of $id is 50–60 characters', ({ title }) => {
		expect(title.length).toBeGreaterThanOrEqual(50);
		expect(title.length).toBeLessThanOrEqual(60);
	});

	test.each(allMeta)('description of $id is 150–160 characters', ({ description }) => {
		expect(description.length).toBeGreaterThanOrEqual(150);
		expect(description.length).toBeLessThanOrEqual(160);
	});

	test('titles and descriptions are unique', () => {
		expect(new Set(allMeta.map((m) => m.title)).size).toBe(allMeta.length);
		expect(new Set(allMeta.map((m) => m.description)).size).toBe(allMeta.length);
	});
});

describe('FAQ', () => {
	test.each(FAQ)('answer to "$question" has 40–60 words', ({ answer }) => {
		expect(wordCount(answer)).toBeGreaterThanOrEqual(40);
		expect(wordCount(answer)).toBeLessThanOrEqual(60);
	});

	test('FAQPage JSON-LD mirrors the visible FAQ', () => {
		const data = JSON.parse(serializeJsonLd(faqPage())) as {
			mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
		};
		expect(data.mainEntity.map((q) => q.name)).toEqual(FAQ.map((f) => f.question));
		expect(data.mainEntity.map((q) => q.acceptedAnswer.text)).toEqual(FAQ.map((f) => f.answer));
	});
});

describe('structured data', () => {
	test('site graph is valid JSON with business, person and website', () => {
		const data = JSON.parse(serializeJsonLd(siteGraph())) as { '@graph': Array<{ '@type': string }> };
		expect(data['@graph'].map((n) => n['@type'])).toEqual(['ProfessionalService', 'Person', 'WebSite']);
	});

	test('serializeJsonLd escapes "<" so a script tag cannot be closed', () => {
		expect(serializeJsonLd({ text: '</script>' })).not.toContain('</script>');
	});

	test('price catalog leaves out cancellation fees', () => {
		const catalog = priceCatalog() as { itemListElement: Array<{ name: string; price: number }> };
		expect(catalog.itemListElement.some((o) => o.name.includes('Avbestilling'))).toBe(false);
		expect(catalog.itemListElement.find((o) => o.name === 'Liten pakke')?.price).toBe(3500);
	});

	test('image gallery is capped at 30 images', () => {
		const images = Array.from({ length: 40 }, (_, i) => ({ url: `https://x/${i}.jpg`, alt: `Bilde ${i}` }));
		const gallery = imageGallery({ name: 'Bolig', description: 'd', path: '/portfolio/housing', images }) as {
			image: unknown[];
			url: string;
		};
		expect(gallery.image).toHaveLength(30);
		expect(gallery.url).toBe('https://fotods.no/portfolio/housing');
	});
});

describe('static files', () => {
	test('sitemap lists public pages only', () => {
		const xml = buildSitemapXml();
		for (const path of publicPaths()) {
			expect(xml).toContain(`<loc>https://fotods.no${path === '/' ? '/' : path}</loc>`);
		}
		expect(xml).not.toMatch(/admin|auth|api|category\//);
	});

	test('llms.txt follows the llmstxt.org layout', () => {
		const txt = buildLlmsTxt();
		const lines = txt.split('\n');
		expect(lines[0]).toMatch(/^# FotoDS/);
		expect(lines[2]).toMatch(/^> FotoDS er/);
		expect(txt).toContain('## Sider');
		expect(txt).toContain('(https://fotods.no/priser)');
	});

	test('noscript fallback has one h1, the definition and every FAQ question', () => {
		const html = buildNoscriptBody();
		expect(html.match(/<h1>/g)).toHaveLength(1);
		expect(html).toContain('FotoDS er fotografivirksomheten');
		for (const item of FAQ) expect(html).toContain(escapeHtml(item.question));
	});

	test('head tags carry the home title and helmet-managed meta', () => {
		const tags = buildHeadTags('{}');
		expect(tags.find((t) => t.tag === 'title')?.children).toBe(PAGES.home.title);
		const description = tags.find((t) => t.attrs?.name === 'description');
		expect(description?.attrs?.['data-react-helmet']).toBe('true');
		expect(tags.some((t) => t.attrs?.rel === 'canonical')).toBe(false);
	});
});

describe('photoAlt', () => {
	test('ignores placeholder titles such as "." or "x"', () => {
		expect(isMeaningfulText('.')).toBe(false);
		expect(isMeaningfulText('x')).toBe(false);
		expect(isMeaningfulText('Stue')).toBe(true);
	});

	test('falls back to category name and position', () => {
		expect(photoAlt({ title: ',', description: '.', categoryName: 'Kveldsbilder', index: 2 })).toBe(
			'Kveldsbilder – bilde 3 fra FotoDS',
		);
	});

	test('uses a real title when there is one', () => {
		expect(photoAlt({ title: 'Stue med peis', index: 0 })).toBe('Stue med peis');
	});
});

describe('per-route HTML', () => {
	const tags = buildHeadTags('{}').filter((t) => t.injectTo === 'head' && t.tag !== 'script');
	const head = tags
		.map((t) => {
			const attrs = Object.entries(t.attrs ?? {}).map(([k, v]) => ` ${k}="${v}"`).join('');
			return t.tag === 'title' ? `<title>${t.children}</title>` : `<${t.tag}${attrs}>`;
		})
		.join('\n');
	const indexHtml = `<html><head>\n${head}\n</head><body></body></html>`;

	test('covers every public path exactly once', () => {
		expect(routeHeads().map((r) => r.path).sort()).toEqual([...publicPaths()].sort());
	});

	test('sets the route title, description and canonical', () => {
		const html = routeHtml(indexHtml, { ...PAGES.priser });
		expect(html).toContain(`<title>${escapeHtml(PAGES.priser.title)}</title>`);
		expect(html).toContain('<link rel="canonical" href="https://fotods.no/priser"');
		expect(html).toContain('<meta property="og:url" content="https://fotods.no/priser"');
		expect(html).not.toContain(escapeHtml(PAGES.home.title));
	});

	test('404 page is noindex and has no canonical', () => {
		const html = routeHtml(indexHtml, NOT_FOUND_HEAD);
		expect(html).toContain('content="noindex, follow"');
		expect(html).not.toContain('rel="canonical"');
	});

	test('maps paths to files under _pages', () => {
		expect(routeHtmlFile('/')).toBe('index.html');
		expect(routeHtmlFile('/portfolio/video')).toBe('_pages/portfolio/video.html');
	});
});
