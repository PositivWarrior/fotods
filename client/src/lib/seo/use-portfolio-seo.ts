import { useQuery } from '@tanstack/react-query';
import type { Category, Photo } from '@shared/schema';
import { PAGES, categoryMeta, categoryPath } from './site';
import { breadcrumbs, imageGallery, type JsonLd } from './structured-data';
import { photoAlt } from './photo-alt';

interface PortfolioSeo {
	title: string;
	description: string;
	path?: string;
	noindex: boolean;
	jsonLd: JsonLd[];
}

/**
 * Head data for /portfolio and /portfolio/:category. Uses the same query keys
 * as <Gallery>, so no extra requests are made.
 */
export function usePortfolioSeo(params: {
	categorySlug?: string;
	categories?: Category[];
	activeCategory?: Category;
}): PortfolioSeo {
	const { categorySlug, categories, activeCategory } = params;
	const queryKey = categorySlug
		? [`/api/photos/category/${categorySlug}`]
		: ['/api/photos'];
	const { data: photos } = useQuery<Photo[]>({ queryKey });

	const categoryNames = new Map((categories ?? []).map((c) => [c.id, c.name]));
	const unknownCategory = Boolean(categorySlug && categories && !activeCategory);

	if (unknownCategory) {
		return {
			title: PAGES.portfolio.title,
			description: PAGES.portfolio.description,
			noindex: true,
			jsonLd: [],
		};
	}

	const meta = categorySlug
		? categoryMeta(categorySlug, activeCategory?.name ?? categorySlug)
		: { title: PAGES.portfolio.title, description: PAGES.portfolio.description };
	const path = categorySlug ? categoryPath(categorySlug) : PAGES.portfolio.path;
	const heading = activeCategory ? activeCategory.name : PAGES.portfolio.label;

	const galleryPhotos = (photos ?? []).filter(
		(photo) => !activeCategory || photo.categoryId === activeCategory.id,
	);
	const images = galleryPhotos.map((photo, index) => ({
		url: photo.imageUrl,
		alt: photoAlt({
			title: photo.title,
			description: photo.description,
			categoryName:
				activeCategory?.name ??
				(photo.categoryId ? categoryNames.get(photo.categoryId) : undefined),
			index,
		}),
	}));

	const crumbs = [
		{ name: 'Forside', path: PAGES.home.path },
		{ name: PAGES.portfolio.label, path: PAGES.portfolio.path },
		...(categorySlug ? [{ name: heading, path }] : []),
	];

	const jsonLd: JsonLd[] = [breadcrumbs(crumbs)];
	if (images.length > 0) {
		jsonLd.push(
			imageGallery({
				name: `${heading} – FotoDS`,
				description: meta.description,
				path,
				images,
			}),
		);
	}

	return { title: meta.title, description: meta.description, path, noindex: false, jsonLd };
}
