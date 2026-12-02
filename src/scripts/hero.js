// NEW INTRO: red cover with "Jsme (UPPER)", like the page transition.
// (The old intro, with the big logo flying into the navbar, is saved in scripts/hero2.js.)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { CustomEase } from 'gsap/CustomEase';
import './smooth-scroll.js'; // makes sure the smooth scroll exists before we use it

gsap.registerPlugin(ScrollTrigger, CustomEase);

// The page always starts at the very top.
history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const hero = document.querySelector('.hero');
const logo = document.querySelector('.hero-logo');

if (hero && logo) {
    setupHero();
}

function setupHero() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Layout.astro already decided if the intro plays (first visit in this tab only).
    const playsIntro = document.documentElement.hasAttribute('data-intro');
    // true when the page was refreshed (F5 / reload button)
    const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
    // Coming from another page to a section, e.g. /#contacts (not on refresh: that goes to the top)
    const target = !isReload && location.hash ? document.getElementById(location.hash.slice(1)) : null;
    const canHover = window.matchMedia('(hover: hover)').matches;
    const smoother = ScrollSmoother.get(); // null when reduced motion is on

    const intro = hero.querySelector('.hero-intro');
    const introText = hero.querySelector('.hero-intro-text');
    const introParts = [...hero.querySelectorAll('.hero-intro-part')]; // "J s m e" + the 7 logo shapes, left to right
    const letters = [...hero.querySelectorAll('.hero-letter')];
    const scrollHint = hero.querySelector('.hero-scroll');
    const scrollHintIcon = hero.querySelector('.hero-scroll-icon');

    // ---------- Settings (tweak the intro here) ----------
    // All times are in seconds.

    // Easing, same as the page transition
    const easeIn = 'expo.out';  // coming IN: as fast as possible at first, then brakes into place
    const easeOut = 'expo.in';  // going OUT: slow at first, then as fast as possible

    // 1. "Jsme (UPPER)" on the red cover
    const partsInAt = 0.2;      // the first letter starts this long after the page loads
    const partDuration = 0.4;   // one letter sliding up
    const partStagger = 0.025;  // gap between two letters (left to right). Smaller = more together
    const holdTime = 0.4;      // how long "Jsme (UPPER)" stays on screen before leaving

    // 2. Red cover leaving through the top (takes "Jsme (UPPER)" with it)
    const coverDuration = 0.8;

    // 3. Hero title ("Jsme platforma pro rozvoj…")
    const titleAt = 0.45;       // starts this long after the cover starts leaving
    const titleEase = CustomEase.create('intro', 'M0,0 C0.42,0 0.3,1 1,1');
    const letterDuration = 0.55; // one letter sliding up
    const letterStagger = 0.014; // gap between two letters. Smaller = more together

    // 4. Scrolling
    const hintAt = 0.85;        // scroll unlocks at 85% of the title animation
    const hintFadeIn = 0.8;     // the "scroll down" mouse icon fading in

    // ---------- UPPER logo: sits in the navbar from the start ----------
    // Its height comes from --navbar-logo-height in tokens.css (40px, 28px on phones).
    const logoHeight = () =>
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navbar-logo-height')) || 40;

    // The logo's center lines up with the navbar's center.
    const logoTop = () => {
        const navbar = document.querySelector('.navbar-inner').getBoundingClientRect();
        return navbar.top + navbar.height / 2 - logoHeight() / 2;
    };

    // position: fixed doesn't work inside the smooth scroll content,
    // so the logo moves out of it, straight into <body>.
    // Placed right after the navbar, so it's also next in the keyboard (Tab) order.
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        navbar.after(logo);
    } else {
        document.body.append(logo);
    }

    const placeLogo = () => gsap.set(logo, { top: logoTop() });
    gsap.set(logo, { xPercent: -50, opacity: 1 });
    placeLogo();
    window.addEventListener('resize', placeLogo);
    window.addEventListener('load', placeLogo);

    setupLogoHover();
    setupLogoClick();

    // Title letters start hidden in their masks (also set in CSS, but GSAP needs to know it too).
    gsap.set(letters, { y: 0, yPercent: 100 });

    // ---------- No intro this time: show the end state right away ----------
    if (!playsIntro) {
        intro?.remove();
        gsap.set(letters, { yPercent: 0 });
        gsap.set(scrollHintIcon, { opacity: 1 });
        if (!reduceMotion) fadeScrollHint();
        if (target) scrollToTarget();
        return;
    }

    // Jumps to the section as soon as all scripts are ready (still under the transition cover),
    // and once more when everything (images too) has loaded, in case the page height changed.
    function scrollToTarget() {
        const jump = () => {
            if (smoother) {
                smoother.scrollTo(target, false, 'top top');
            } else {
                target.scrollIntoView();
            }
        };
        document.addEventListener('DOMContentLoaded', () => {
            ScrollTrigger.refresh();
            jump();
        });
        window.addEventListener('load', jump);
        // Removes "#contacts" from the address, so a refresh starts at the top again.
        history.replaceState(null, '', location.pathname);
    }

    // Lock scrolling until the intro is (almost) done.
    // The navbar menu checks data-intro so it doesn't unlock it early.
    document.documentElement.dataset.intro = 'playing';
    if (smoother) {
        smoother.scrollTo(0, false);
        smoother.paused(true);
    }

    // The cover is position: fixed too, so it moves into <body> as well.
    document.body.append(intro);

    fadeScrollHint();

    // ---------- Scroll hint: fades out over the first 35% of a screen of scrolling ----------
    // (its own animation is plain CSS, see Hero.astro)
    function fadeScrollHint() {
        gsap.to(scrollHint, {
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: () => '+=' + window.innerHeight * 0.35,
                scrub: true,
            },
        });
    }

    // ---------- Intro timeline ----------
    // Where each part starts: letters 100% down (their own height),
    // logo shapes down by their mask height (data-offset).
    const startY = (i, part) => (part.dataset.offset ? Number(part.dataset.offset) : 0);
    const startYPercent = (i, part) => (part.dataset.offset ? 0 : 100);

    gsap.set(introParts, { y: startY, yPercent: startYPercent });
    gsap.set(introText, { visibility: 'visible' });

    const timeline = gsap.timeline();

    // 1. "Jsme (UPPER)" slides up, letter by letter, left to right.
    timeline.to(
        introParts,
        { y: 0, yPercent: 0, duration: partDuration, stagger: partStagger, ease: easeIn },
        partsInAt
    );

    // 2. It stays for a moment, then the red cover leaves through the top, taking the text with it.
    const leaveAt = timeline.duration() + holdTime;
    timeline.to(intro, { yPercent: -100, duration: coverDuration, ease: easeOut, onComplete: () => intro.remove() }, leaveAt);

    // 3. Meanwhile the title letters pop up.

    const title = gsap.to(letters, {
        yPercent: 0,
        duration: letterDuration,
        stagger: letterStagger,
        ease: titleEase,
    });
    timeline.add(title, leaveAt + titleAt);

    timeline.call(unlockScroll, null, leaveAt + titleAt + title.duration() * hintAt);

    // 4. Show the scroll hint and let the user scroll.
    function unlockScroll() {
        delete document.documentElement.dataset.intro;
        const menuIsOpen = document.getElementById('menu-button')?.getAttribute('aria-expanded') === 'true';
        if (smoother && !menuIsOpen) smoother.paused(false);

        gsap.to(scrollHintIcon, { opacity: 1, duration: hintFadeIn, ease: 'power1.out' });
    }

    // ---------- Logo in the navbar: hover scale + click to top ----------
    function setupLogoHover() {
        if (!canHover) return; // runs with reduced motion too (like the other logos)
        const logoSvg = logo.querySelector('svg');
        const hoverEase = CustomEase.create('logoHover', 'M0,0 C0.16,1 0.3,1 1,1');

        logo.addEventListener('mouseenter', () => {
            gsap.to(logoSvg, { scale: 1.05, duration: 0.4, ease: hoverEase, overwrite: 'auto' });
        });
        logo.addEventListener('mouseleave', () => {
            gsap.to(logoSvg, { scale: 1, duration: 0.4, ease: hoverEase, overwrite: 'auto' });
        });
    }

    function setupLogoClick() {
        logo.addEventListener('click', () => {
            if (smoother) {
                smoother.scrollTo(0, true);
            } else {
                window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            }
        });
    }
}
