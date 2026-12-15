import { Helmet } from 'react-helmet';
import {
	OG_IMAGE,
	OG_IMAGE_HEIGHT,
	OG_IMAGE_WIDTH,
	OG_LOCALE,
	SITE_NAME,
	absoluteUrl,
} from '@/lib/seo/site';
import { serializeJsonLd, type JsonLd } from '@/lib/seo/structured-data';

const INDEXABLE = 'index, follow, max-image-preview:large';
const NOT_INDEXABLE = 'noindex, follow';

interface PageSeoProps {
	title: string;
	description: string;
	/** Canonical path, e.g. "/priser". Omitted for noindex pages. */
	path?: string;
	noindex?: boolean;
	jsonLd?: JsonLd[];
}

/**
 * Per-page head tags. index.html carries the same tags for the home page
 * (marked data-react-helmet) so Helmet replaces them on every route.
 */
export function PageSeo({ title, description, path, noindex = false, jsonLd = [] }: PageSeoProps) {
	const url = path ? absoluteUrl(path) : undefined;

	return (
		<Helmet>
			<title>{title}</title>
			<meta name="description" content={description} />
			<meta name="robots" content={noindex ? NOT_INDEXABLE : INDEXABLE} />
			{!noindex && url && <link rel="canonical" href={url} />}
			<meta property="og:type" content="website" />
			<meta property="og:site_name" content={SITE_NAME} />
			<meta property="og:locale" content={OG_LOCALE} />
			<meta property="og:title" content={title} />
			<meta property="og:description" content={description} />
			{url && <meta property="og:url" content={url} />}
			<meta property="og:image" content={OG_IMAGE} />
			<meta property="og:image:width" content={String(OG_IMAGE_WIDTH)} />
			<meta property="og:image:height" content={String(OG_IMAGE_HEIGHT)} />
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:title" content={title} />
			<meta name="twitter:description" content={description} />
			<meta name="twitter:image" content={OG_IMAGE} />
			{jsonLd.map((data, index) => (
				<script key={index} type="application/ld+json">
					{serializeJsonLd(data)}
				</script>
			))}
		</Helmet>
	);
}
