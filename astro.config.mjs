// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
// On GitHub Pages the deploy workflow passes in the site URL and repo sub-path.
export default defineConfig({
	site: process.env.PAGES_ORIGIN,
	base: process.env.PAGES_BASE_PATH || '/',
});
