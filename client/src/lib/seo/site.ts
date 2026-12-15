// SEO facts and page metadata for fotods.no.
// Every fact here is taken from content already on the site (contact section,
// about section, price list). Do not add facts that are not shown on the site.
// Plain data only: imported both by React pages and by the Vite SEO plugin.

import { findExtraPrice, findPackage } from '../pricing';

export const SITE_URL = 'https://fotods.no';
export const SITE_NAME = 'FotoDS';
export const SITE_LANGUAGE = 'nb-NO';
export const OG_LOCALE = 'nb_NO';
export const OG_IMAGE = `${SITE_URL}/images/og-fotods.jpg`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const LOGO_URL = `${SITE_URL}/images/Logo_solo.png`;

export const BUSINESS = {
	name: 'FotoDS',
	alternateName: 'Dawid Siedlec Fotografi',
	photographer: 'Dawid Siedlec',
	jobTitle: 'Eiendomsfotograf',
	email: 'info@fotods.no',
	telephone: '+47 925 50 152',
	streetAddress: 'Ila Alle 76',
	postalCode: '1605',
	addressLocality: 'Fredrikstad',
	addressCountry: 'NO',
	areaServed: 'Norge',
	sameAs: [
		'https://www.instagram.com/eiendom_fotods.no/',
		'https://www.facebook.com/fotods.no',
	],
} as const;

/** First paragraph on the home page (definition for search and AI answers). */
export const DEFINITION =
	'FotoDS er fotografivirksomheten til Dawid Siedlec, en eiendomsfotograf i Fredrikstad. ' +
	'Jeg fotograferer boliger og eiendom for boligselgere og eiendomsmeglere, ' +
	'og tilbyr også kveldsbilder, dronebilder, video og plantegninger.';

export interface PageMeta {
	path: string;
	title: string;
	description: string;
	/** Short label used in llms.txt and the noscript fallback. */
	label: string;
}

export const PAGES = {
	home: {
		path: '/',
		label: 'Forside',
		title: 'Eiendomsfotograf i Fredrikstad | FotoDS – Dawid Siedlec',
		description:
			'FotoDS er Dawid Siedlecs fotografi i Fredrikstad: eiendomsfotografering av boliger med kveldsbilder, dronebilder, video og plantegning. Se priser og bestill.',
	},
	portfolio: {
		path: '/portfolio',
		label: 'Portefølje',
		title: 'Portefølje: boligfoto, kveld, drone og video | FotoDS',
		description:
			'Se porteføljen til FotoDS: boligfoto, kveldsbilder, dronebilder, video og portretter tatt av eiendomsfotograf Dawid Siedlec i Fredrikstad. Ta kontakt.',
	},
	about: {
		path: '/about',
		label: 'Om meg',
		title: 'Om Dawid Siedlec – eiendomsfotograf i Fredrikstad | FotoDS',
		description:
			'Dawid Siedlec er eiendomsfotograf med over fire års erfaring. Han jobber tett med meglere, arkitekter og huseiere for bilder som viser boligens beste sider.',
	},
	priser: {
		path: '/priser',
		label: 'Priser',
		title: 'Priser på eiendomsfotografering fra 3500 NOK | FotoDS',
		description:
			'Priser hos FotoDS: boligfoto fra 3500 NOK, Premium pakke 8000 NOK med drone- og kveldsbilder, video fra 2000 NOK og plantegning 2D/3D. Alle priser inkl. mva.',
	},
	contact: {
		path: '/contact',
		label: 'Kontakt',
		title: 'Kontakt FotoDS – bestill eiendomsfotograf i Fredrikstad',
		description:
			'Kontakt FotoDS i Fredrikstad for eiendomsfoto i hele Norge. Send en melding, skriv til info@fotods.no eller ring +47 925 50 152 for en uforpliktende prat.',
	},
} satisfies Record<string, PageMeta>;

export interface CategoryMeta {
	slug: string;
	title: string;
	description: string;
}

/**
 * Portfolio categories that are linked from the site navigation.
 * Categories themselves live in the database; this list only controls
 * the sitemap and per-category titles. Unknown slugs fall back to a template.
 */
export const CATEGORY_META: CategoryMeta[] = [
	{
		slug: 'housing',
		title: 'Boligfotografering – bilder av bolig og eiendom | FotoDS',
		description:
			'Boligfotografering fra FotoDS: utvalgte bilder av boliger og eiendom tatt av fotograf Dawid Siedlec i Fredrikstad. Se bildene og ta kontakt for bestilling.',
	},
	{
		slug: 'housing-evening',
		title: 'Kveldsbilder av bolig – eiendomsfoto om kvelden | FotoDS',
		description:
			'Kveldsbilder av boliger fra FotoDS i Fredrikstad. Se eksempler på eiendomsfoto tatt i kveldslys av Dawid Siedlec, og bestill dem som tillegg eller i pakke.',
	},
	{
		slug: 'housing-drone',
		title: 'Dronebilder av bolig og eiendom fra luften | FotoDS',
		description:
			'Dronebilder av boliger og eiendom fra FotoDS. Se eksempler på bilder tatt fra luften av fotograf Dawid Siedlec i Fredrikstad, og bestill dronefoto til salget.',
	},
	{
		slug: 'housing-details',
		title: 'Detaljbilder av bolig og interiør – portefølje | FotoDS',
		description:
			'Detaljbilder fra FotoDS: utvalgte nærbilder av interiør og detaljer i boliger, tatt av eiendomsfotograf Dawid Siedlec i Fredrikstad. Se bildene og ta kontakt.',
	},
	{
		slug: 'video',
		title: 'Video av bolig – videopresentasjon av eiendom | FotoDS',
		description:
			'Videopresentasjon av bolig fra FotoDS: 30 sekunders video eller 60 sekunder med dronevideo. Se eksempler fra eiendomsfotograf Dawid Siedlec i Fredrikstad.',
	},
	{
		slug: 'business',
		title: 'Portretter og portrettfotografering – portefølje | FotoDS',
		description:
			'Portretter fra FotoDS: utvalgte portrettbilder tatt av fotograf Dawid Siedlec i Fredrikstad. Se porteføljen og ta kontakt for å avtale portrettfotografering.',
	},
];

export function categoryPath(slug: string): string {
	return `/portfolio/${slug}`;
}

export function categoryMeta(slug: string, name: string): CategoryMeta {
	const known = CATEGORY_META.find((c) => c.slug === slug);
	if (known) return known;
	return {
		slug,
		title: `${name} – portefølje | FotoDS – Dawid Siedlec`,
		description: `${name}: utvalgte bilder fra FotoDS, eiendomsfotograf Dawid Siedlec i Fredrikstad. Se porteføljen og ta kontakt for bestilling av fotografering.`,
	};
}

export function absoluteUrl(path: string): string {
	return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/** Public, indexable URLs (sitemap, llms.txt). */
export function publicPaths(): string[] {
	return [
		PAGES.home.path,
		PAGES.portfolio.path,
		...CATEGORY_META.map((c) => categoryPath(c.slug)),
		PAGES.about.path,
		PAGES.priser.path,
		PAGES.contact.path,
	];
}

export interface FaqItem {
	question: string;
	answer: string;
}

const liten = findPackage('Liten pakke');
const medium = findPackage('Medium pakke');
const premium = findPackage('Premium pakke');

/** Visible FAQ on the home page; also the source of FAQPage JSON-LD. */
export const FAQ: FaqItem[] = [
	{
		question: 'Hvilke fototjenester tilbyr FotoDS?',
		answer:
			'FotoDS tilbyr eiendomsfotografering av boliger og eiendom. I tillegg kan du bestille kveldsbilder, dronebilder, videopresentasjon av boligen og plantegning i 2D eller 3D. Porteføljen viser også portretter. Jeg jobber tett med eiendomsmeglere, interiørdesignere, arkitekter, bedriftseiere og huseiere som trenger gode bilder av en eiendom.',
	},
	{
		question: 'Hva koster eiendomsfotografering?',
		answer: `${liten.name} koster ${liten.price} og gir 20+ bilder. ${medium.name} koster ${medium.price} og gir 30+ bilder. ${premium.name} koster ${premium.price} og gir 45+ bilder, fem dronebilder og fem kveldsbilder. Alle pakkene inkluderer plantegning 2D, og alle priser er inkludert mva. Full prisliste finner du på siden Priser.`,
	},
	{
		question: 'Hvordan bestiller jeg fotografering?',
		answer: `Du bestiller ved å sende en melding via kontaktskjemaet på nettsiden, sende e-post til ${BUSINESS.email} eller ringe ${BUSINESS.telephone}. Fortell kort om eiendommen og hvilken pakke eller tjeneste du ønsker, så kommer jeg tilbake til deg for å avtale tidspunkt for fotograferingen.`,
	},
	{
		question: 'Hvor holder FotoDS til, og hvor tar du oppdrag?',
		answer: `FotoDS holder til i ${BUSINESS.streetAddress}, ${BUSINESS.postalCode} ${BUSINESS.addressLocality}. Jeg er tilgjengelig for prosjekter i hele Norge. Ta kontakt via kontaktskjemaet, på e-post eller på telefon, så avklarer vi sted, tidspunkt og hvilke bilder du trenger før fotograferingen. Oppgi gjerne adressen til eiendommen i meldingen.`,
	},
	{
		question: 'Tilbyr du dronebilder, kveldsbilder og video?',
		answer: `Ja. Fem dronebilder koster ${findExtraPrice('Drone Bilder', 0)}. Kveldsbilder koster ${findExtraPrice('Kvelds bilder', 0)} i sommerhalvåret og ${findExtraPrice('Kvelds bilder', 1)} i vinterhalvåret. En videopresentasjon av boligen på 30 sekunder koster ${findExtraPrice('Video tjenester', 0)}, og 60 sekunder med dronevideo koster ${findExtraPrice('Video tjenester', 1)}. ${premium.name} inkluderer også fem dronebilder og fem kveldsbilder.`,
	},
	{
		question: 'Hvem er fotografen bak FotoDS?',
		answer:
			'Jeg heter Dawid Siedlec og er bolig- og eiendomsfotograf basert i Fredrikstad, med over fire års erfaring. Jeg er først og fremst serviceinnstilt, og det er viktig for meg at både boligselger og megler sitter igjen med en god opplevelse etter hvert fotooppdrag.',
	},
];
