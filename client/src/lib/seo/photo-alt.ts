// Alt text for portfolio photos. Photo titles in the database are often
// placeholders such as "." or "x", so they are only used when they look like
// real text; otherwise the category name gives the image a meaningful alt.

const MIN_MEANINGFUL_LENGTH = 3;

export function isMeaningfulText(text: string | null | undefined): boolean {
	if (!text) return false;
	const letters = text.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '');
	return letters.length >= MIN_MEANINGFUL_LENGTH;
}

export function photoAlt(params: {
	title?: string | null;
	description?: string | null;
	categoryName?: string | null;
	index: number;
}): string {
	if (isMeaningfulText(params.title)) return params.title!.trim();
	if (isMeaningfulText(params.description)) return params.description!.trim();
	const category = params.categoryName?.trim() || 'Eiendomsfoto';
	return `${category} – bilde ${params.index + 1} fra FotoDS`;
}
