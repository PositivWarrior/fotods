// Single source of truth for prices shown on /priser, in the FAQ and in
// structured data. Plain data only (no React/icons) so the Vite SEO plugin can
// import it at build time.

export type PackageCategory = 'Eiendomsfotografering' | 'Tilleggstjenester';
export type PackageIcon = 'home' | 'settings';

export interface PricingPackage {
	category: PackageCategory;
	name: string;
	price: string;
	features: string[];
	icon: PackageIcon;
	popular?: boolean;
}

export interface ExtraService {
	name: string;
	items: Array<{ description: string; price: string }>;
}

export const pricingPackages: PricingPackage[] = [
	{
		category: 'Eiendomsfotografering',
		name: 'Liten pakke',
		price: '3500 NOK',
		features: ['20 bilder +', '2 maste foto', 'Plantegning 2D'],
		icon: 'home',
	},
	{
		category: 'Eiendomsfotografering',
		name: 'Medium pakke',
		price: '6500 NOK',
		features: ['30 bilder +', '2 maste foto', 'Plantegning 2D'],
		icon: 'home',
	},
	{
		category: 'Eiendomsfotografering',
		name: 'Premium pakke',
		price: '8000 NOK',
		features: [
			'45 bilder +',
			'2 maste foto',
			'5 drone bilder',
			'5 kvelds bilder',
			'Plantegning 2D',
		],
		icon: 'home',
		popular: true,
	},
	{
		category: 'Tilleggstjenester',
		name: 'Plantegning 2D',
		price: '400 NOK',
		features: ['Plantegning 2D'],
		icon: 'settings',
	},
	{
		category: 'Tilleggstjenester',
		name: 'Plantegning 3D',
		price: '1000 NOK',
		features: ['Plantegning 3D'],
		icon: 'settings',
	},
];

export const extraServices: ExtraService[] = [
	{
		name: 'Kvelds bilder',
		items: [
			{ description: 'Sommerhalvåret', price: '4500 NOK' },
			{ description: 'Vinterhalvåret', price: '3000 NOK' },
		],
	},
	{
		name: 'Drone Bilder',
		items: [{ description: '5 bilder', price: '3000 NOK' }],
	},
	{
		name: 'Video tjenester',
		items: [
			{
				description: '30 sekunders video presentasjon av bolig',
				price: '2000 NOK',
			},
			{
				description:
					'60 sekunders video presentasjon av bolig med drone video inkludert',
				price: '3500 NOK',
			},
		],
	},
	{
		name: 'Andre tjenester',
		items: [
			{ description: 'Nøkkel henting', price: '300 NOK' },
			{ description: 'Avbestilling samme dag', price: '1500 NOK' },
		],
	},
];

/** "3500 NOK" -> 3500 */
export function priceAmount(price: string): number {
	return Number(price.replace(/[^\d]/g, ''));
}

export function findPackage(name: string): PricingPackage {
	const pkg = pricingPackages.find((p) => p.name === name);
	if (!pkg) throw new Error(`Unknown pricing package: ${name}`);
	return pkg;
}

export function findExtraPrice(serviceName: string, index: number): string {
	const service = extraServices.find((s) => s.name === serviceName);
	const item = service?.items[index];
	if (!item) throw new Error(`Unknown extra service: ${serviceName}[${index}]`);
	return item.price;
}
