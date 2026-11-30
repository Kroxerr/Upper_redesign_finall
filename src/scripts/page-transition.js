import { gsap } from 'gsap';

// Page transition between the site's own pages (home, cookies, accessibility).
// It takes about 1.5 seconds, split in two halves:
// 1. Leaving (old page): the red cover rises over the page, the logo shapes slide up into place.
// 2. Arriving (new page): the shapes slide up and away, the red cover leaves through the top.
// Between the two, the browser opens the new page. sessionStorage tells the new page
// that it should start covered and play the second half.

const overlay = document.querySelector('.page-transition');
const shapes = gsap.utils.toArray('.page-transition-shape');
const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Settings ----------
// The letters use the same easing as the red cover:
// coming in = as fast as possible at first, then brakes into place;
// going out = slow at first, then as fast as possible.
const easeIn = 'expo.out';  // used when things come IN
const easeOut = 'expo.in';  // used when things go OUT
const coverDuration = 0.65;  // red cover rising over the page
const revealDuration = 0.65;  // red cover leaving through the top
const revealAt = 0.15;        // the cover starts leaving this long after the letters
const shapeDuration = 0.4;   // one letter sliding
const shapeStagger = 0.035;  // gap between two letters (left to right). Smaller = more together
const shapesInAt = 0.25;      // letters start coming in this long after the cover

const offset = (i, shape) => Number(shape.dataset.offset);

// sessionStorage can be blocked by strict privacy settings, so every use is wrapped in try.
function remember() {
    try {
        sessionStorage.setItem('upper-transition', '1');
    } catch {}
}

// ---------- 1. Leaving the page ----------
let isLeaving = false;

function leave(url) {
    isLeaving = true;
    root.dataset.transition = 'leaving';

    gsap.timeline({
        onComplete: () => {
            remember();
            window.location.href = url;
        },
    })
        .fromTo(overlay, { yPercent: 100 }, { yPercent: 0, duration: coverDuration, ease: easeIn }, 0)
        .fromTo(
            shapes,
            { y: offset },
            { y: 0, duration: shapeDuration, stagger: shapeStagger, ease: easeIn },
            shapesInAt
        );
}

// ---------- 2. Arriving on the page ----------
function arrive() {
    gsap.set(overlay, { yPercent: 0 });
    gsap.set(shapes, { y: 0 });

    gsap.timeline({ delay: 0.1, onComplete: reset })
        .to(shapes, { y: (i, shape) => -offset(i, shape), duration: shapeDuration, stagger: shapeStagger, ease: easeOut }, 0)
        .to(overlay, { yPercent: -100, duration: revealDuration, ease: easeOut }, revealAt);
}

// Back to normal: cover hidden, ready for the next transition.
function reset() {
    isLeaving = false;
    delete root.dataset.transition;
    gsap.set(overlay, { clearProps: 'transform' });
    gsap.set(shapes, { clearProps: 'transform' });
}

// Removes a trailing "/", so "/zasady-cookies" and "/zasady-cookies/" count as the same page.
const pagePath = (url) => url.pathname.replace(/\/$/, '') || '/';

if (overlay && !reduceMotion) {
    // The page was opened through the transition (Layout.astro set data-transition="arriving").
    if (root.dataset.transition === 'arriving') {
        arrive();
    }

    // Any click on a link to another page of this site starts the transition.
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href]');
        if (!link || event.defaultPrevented || isLeaving) return;

        // Let the browser handle new tabs (ctrl/cmd click, middle click, target="_blank") and downloads.
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;

        const url = new URL(link.href, window.location.href);
        if (url.origin !== window.location.origin) return; // another website
        if (pagePath(url) === pagePath(window.location)) return; // same page (e.g. "#contacts" on home)

        event.preventDefault();
        leave(url.href);
    });

    // Pressing the browser's Back button can show the old page straight from memory,
    // still covered from when we left it. Uncover it.
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) reset();
    });
}
