// JSON-LD builders (schema.org). Only facts from ./site.ts and ../pricing.ts.

import {
	BUSINESS,
	FAQ,
	LOGO_URL,
	OG_IMAGE,
	PAGES,
	SITE_LANGUAGE,
	SITE_NAME,
	SITE_URL,
	absoluteUrl,
	type FaqItem,
} from './site';
import { pricingPackages, extraServices, priceAmount } from '../pricing';

export type JsonLd = Record<string, unknown>;

export const BUSINESS_ID = `${SITE_URL}/#business`;
export const PERSON_ID = `${SITE_URL}/#dawid-siedlec`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Site-wide graph: business, photographer and website. */
export function siteGraph(): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'ProfessionalService',
				'@id': BUSINESS_ID,
				name: BUSINESS.name,
				alternateName: BUSINESS.alternateName,
				description:
					'Eiendomsfotografering av boliger og eiendom, kveldsbilder, dronebilder, video og plantegninger.',
				url: `${SITE_URL}/`,
				logo: LOGO_URL,
				image: OG_IMAGE,
				email: BUSINESS.email,
				telephone: BUSINESS.telephone,
				address: {
					'@type': 'PostalAddress',
					streetAddress: BUSINESS.streetAddress,
					postalCode: BUSINESS.postalCode,
					addressLocality: BUSINESS.addressLocality,
					addressCountry: BUSINESS.addressCountry,
				},
				areaServed: { '@type': 'Country', name: BUSINESS.areaServed },
				founder: { '@id': PERSON_ID },
				sameAs: [...BUSINESS.sameAs],
			},
			{
				'@type': 'Person',
				'@id': PERSON_ID,
				name: BUSINESS.photographer,
				jobTitle: BUSINESS.jobTitle,
				url: absoluteUrl(PAGES.about.path),
				worksFor: { '@id': BUSINESS_ID },
			},
			{
				'@type': 'WebSite',
				'@id': WEBSITE_ID,
				url: `${SITE_URL}/`,
				name: SITE_NAME,
				inLanguage: SITE_LANGUAGE,
				publisher: { '@id': BUSINESS_ID },
			},
		],
	};
}

export function faqPage(items: FaqItem[] = FAQ): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: items.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: { '@type': 'Answer', text: item.answer },
		})),
	};
}

export function breadcrumbs(items: Array<{ name: string; path: string }>): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	};
}

export interface GalleryImage {
	url: string;
	alt: string;
}

const MAX_GALLERY_IMAGES = 30;

export function imageGallery(params: {
	name: string;
	description: string;
	path: string;
	images: GalleryImage[];
}): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'ImageGallery',
		name: params.name,
		description: params.description,
		url: absoluteUrl(params.path),
		inLanguage: SITE_LANGUAGE,
		author: { '@id': PERSON_ID },
		publisher: { '@id': BUSINESS_ID },
		isPartOf: { '@id': WEBSITE_ID },
		image: params.images.slice(0, MAX_GALLERY_IMAGES).map((img) => ({
			'@type': 'ImageObject',
			contentUrl: img.url,
			name: img.alt,
		})),
	};
}

function offer(name: string, description: string, price: string): JsonLd {
	return {
		'@type': 'Offer',
		name,
		description,
		price: priceAmount(price),
		priceCurrency: 'NOK',
		priceSpecification: {
			'@type': 'PriceSpecification',
			price: priceAmount(price),
			priceCurrency: 'NOK',
			valueAddedTaxIncluded: true,
		},
	};
}

/** Price list from /priser as an OfferCatalog attached to the business. */
export function priceCatalog(): JsonLd {
	const packageOffers = pricingPackages.map((pkg) =>
		offer(pkg.name, pkg.features.join(', '), pkg.price),
	);
	// Cancellation fees are not offers, so they are left out.
	const extraOffers = extraServices.flatMap((service) =>
		service.items
			.filter((item) => !item.description.startsWith('Avbestilling'))
			.map((item) =>
			offer(`${service.name}: ${item.description}`, item.description, item.price),
		),
	);
	return {
		'@context': 'https://schema.org',
		'@type': 'OfferCatalog',
		name: 'Priser – FotoDS',
		url: absoluteUrl(PAGES.priser.path),
		offeredBy: { '@id': BUSINESS_ID },
		itemListElement: [...packageOffers, ...extraOffers],
	};
}

/** Serialize for a <script type="application/ld+json"> tag. */
export function serializeJsonLd(data: JsonLd): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}
