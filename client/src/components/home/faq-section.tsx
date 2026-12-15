import { FAQ } from '@/lib/seo/site';

/** Visible FAQ; the same items feed the FAQPage JSON-LD on the home page. */
export function FaqSection() {
	return (
		<section id="faq" className="py-20 bg-muted" aria-labelledby="faq-heading">
			<div className="container mx-auto px-6">
				<div className="max-w-3xl mx-auto">
					<h2
						id="faq-heading"
						className="text-3xl font-poppins font-semibold text-center mb-12"
					>
						Ofte stilte spørsmål
					</h2>
					<div className="space-y-8">
						{FAQ.map((item) => (
							<div key={item.question}>
								<h3 className="text-xl font-poppins font-medium mb-3">
									{item.question}
								</h3>
								<p className="text-secondary leading-relaxed">
									{item.answer}
								</p>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
