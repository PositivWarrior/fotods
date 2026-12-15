import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';
import { fileURLToPath } from 'url';
import type { Plugin } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import {
	NOT_FOUND_HEAD,
	buildHeadTags,
	buildLlmsTxt,
	buildSitemapXml,
	routeHeads,
	routeHtml,
	routeHtmlFile,
} from './client/src/lib/seo/static-files';
import { serializeJsonLd, siteGraph } from './client/src/lib/seo/structured-data';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Bakes SEO data from client/src/lib/seo into the static build:
 * home-page meta + site-wide JSON-LD + <noscript> text in index.html,
 * and generated /sitemap.xml and /llms.txt.
 */
function fotodsSeo(): Plugin {
	return {
		name: 'fotods-seo',
		transformIndexHtml() {
			return buildHeadTags(serializeJsonLd(siteGraph()));
		},
		generateBundle() {
			this.emitFile({
				type: 'asset',
				fileName: 'sitemap.xml',
				source: buildSitemapXml(),
			});
			this.emitFile({
				type: 'asset',
				fileName: 'llms.txt',
				source: buildLlmsTxt(),
			});
		},
		// After index.html is written: one HTML file per route with its own
		// title, description and canonical (served by .htaccess), plus 404.html.
		writeBundle(options) {
			const outDir = options.dir ?? path.resolve(__dirname, 'dist/public');
			const indexHtml = readFileSync(path.join(outDir, 'index.html'), 'utf-8');
			for (const head of [...routeHeads(), NOT_FOUND_HEAD]) {
				const file = head === NOT_FOUND_HEAD ? '404.html' : routeHtmlFile(head.path);
				const target = path.join(outDir, file);
				mkdirSync(path.dirname(target), { recursive: true });
				writeFileSync(target, routeHtml(indexHtml, head), 'utf-8');
			}
		},
	};
}

export default defineConfig({
	plugins: [
		react(),
		fotodsSeo(),
		runtimeErrorOverlay(),
		...(process.env.NODE_ENV !== 'production' &&
		process.env.REPL_ID !== undefined
			? [
					await import('@replit/vite-plugin-cartographer').then((m) =>
						m.cartographer(),
					),
			  ]
			: []),
	],
	resolve: {
		alias: {
			'@': path.resolve(__dirname, 'client', 'src'),
			'@shared': path.resolve(__dirname, 'shared'),
			'@assets': path.resolve(__dirname, 'attached_assets'),
		},
	},
	root: path.resolve(__dirname, 'client'),
	build: {
		outDir: path.resolve(__dirname, 'dist/public'),
		emptyOutDir: true,
		sourcemap: true,
	},
	server: {
		port: 5173, // Ensure Vite runs on a different port
		proxy: {
			'/api': {
				target: 'http://localhost:3001', // Your backend server - corrected port
				changeOrigin: true,
				secure: false,
			},
		},
	},
});
