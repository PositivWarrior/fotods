import { PageSeo } from '@/components/seo/page-seo';
import { PAGES } from '@/lib/seo/site';
import { faqPage } from '@/lib/seo/structured-data';
import { Hero } from '@/components/home/hero';
import { Introduction } from '@/components/home/introduction';
import { CategoryCollage } from '@/components/home/category-collage';
import { AboutSection } from '@/components/about/about-section';
import { Testimonials } from '@/components/home/testimonials';
import { ContactForm } from '@/components/contact/contact-form';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { FaqSection } from '@/components/home/faq-section';

export default function HomePage() {
	return (
		<>
			<PageSeo
				title={PAGES.home.title}
				description={PAGES.home.description}
				path={PAGES.home.path}
				jsonLd={[faqPage()]}
			/>

			<Header />

			{/* Main Content */}
			<main>
				<Hero />
				<Introduction />

				{/* Category Collage Section */}
				<CategoryCollage />

				<AboutSection showHeroImage={false} />
				<Testimonials />
				<FaqSection />
				<ContactForm />
			</main>

			<Footer />
		</>
	);
}
