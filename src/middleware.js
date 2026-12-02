// Runs for every page while Astro builds it (and in "npm run dev").
// Adds non-breaking spaces after one-letter words in all visible text (see utils/nbsp.js),
// so no component has to remember to do it.
import { defineMiddleware } from 'astro:middleware';
import { nbspHtml } from './utils/nbsp.js';

export const onRequest = defineMiddleware(async (context, next) => {
    const response = await next();

    const type = response.headers.get('content-type');
    if (type && !type.includes('text/html')) return response; // not a page (e.g. an image)

    const html = await response.text();
    return new Response(nbspHtml(html), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
    });
});
