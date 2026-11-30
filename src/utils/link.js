// Adds the site's folder in front of a link to one of our own pages or files.
// On upper.utb.cz the site is at "/", on GitHub Pages it's in "/Upper_redesign_finall/".
// link('zasady-cookies') -> "/zasady-cookies" or "/Upper_redesign_finall/zasady-cookies"
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const link = (path = '') => base + path.replace(/^\//, '');
