// OLD INTRO (saved for later): the big UPPER logo in the middle flies up into the navbar.
// Used by components/Hero2.astro. To bring it back, see the note at the top of Hero2.astro.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { CustomEase } from 'gsap/CustomEase';
import './smooth-scroll.js'; // makes sure the smooth scroll exists before we use it

gsap.registerPlugin(ScrollTrigger, CustomEase);

// The intro always starts at the very top of the page.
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

    const shapes = [...logo.querySelectorAll('.hero-logo-shape')];
    const letters = [...hero.querySelectorAll('.hero-letter')];
    const arrows = [...hero.querySelectorAll('.hero-arrow')];
    const arrowsBox = hero.querySelector('.hero-arrows');
    const scrollHint = hero.querySelector('.hero-scroll');
    const scrollHintIcon = hero.querySelector('.hero-scroll-icon');

    // ---------- Settings ----------
    // One curve shared by the logo, the letters and the scroll hint timing.
    const introEase = CustomEase.create('intro', 'M0,0 C0.42,0 0.3,1 1,1');
    const dockDuration = 1.2;   // logo flying up to the navbar
    const arrowsDelay = 0.2;    // arrows start this long after the logo
    const textDelay = 0.35;     // letters start this long after the logo
    const letterDuration = 0.6; // one letter sliding up
    const letterStagger = 0.02; // gap between two letters
    const hintAt = 0.85;        // scroll unlocks at 85% of the text animation

    // How long each arrow size takes to fly across the screen.
    // Big = "close" = fast, small = "far" = slow.
    const arrowDurations = { lg: 1.0, md: 1.25, sm: 1.5 }; // all done before the text finishes
    const arrowEase = 'power1.in'; // speeds up, never slows down -> never stops on screen
    const arrowBuffer = 24;        // px past the screen edge, so nothing peeks in

    // ---------- Logo size and position ----------
    const logoRatio = 1118 / 378; // logo width / height
    const isPhone = () => window.innerWidth < 768;
    const dockedHeight = () => (isPhone() ? 28 : 40);

    // Docked top = the logo's center lines up with the navbar's center.
    const dockedTop = () => {
        const navbar = document.querySelector('.navbar-inner').getBoundingClientRect();
        return navbar.top + navbar.height / 2 - dockedHeight() / 2;
    };

    // Big logo = 60% of the screen width (80% on phones), centered on screen.
    const bigLogo = () => {
        const height = (window.innerWidth * (isPhone() ? 0.8 : 0.6)) / logoRatio;
        return {
            scale: height / dockedHeight(),
            y: (window.innerHeight - height) / 2 - dockedTop(),
        };
    };

    // position: fixed doesn't work inside the smooth scroll content,
    // so the logo moves out of it, straight into <body>.
    document.body.append(logo);

    let dockStarted = false;
    let isDocked = false;

    const placeLogo = () => {
        gsap.set(logo, { top: dockedTop(), height: dockedHeight() });
        if (!dockStarted) gsap.set(logo, bigLogo());
    };

    gsap.set(logo, { xPercent: -50, transformOrigin: '50% 0%' });
    placeLogo();
    window.addEventListener('resize', placeLogo);
    window.addEventListener('load', placeLogo);

    const dock = () => {
        isDocked = true;
        logo.classList.add('is-docked');
    };

    // ---------- Starting states ----------
    gsap.set(shapes, { y: (i, shape) => Number(shape.dataset.offset) });
    gsap.set(logo, { opacity: 1 });
    gsap.set(letters, { y: 0, yPercent: 100 });

    // ---------- No intro this time: show the end state right away ----------
    if (!playsIntro) {
        dockStarted = true;
        gsap.set(logo, { scale: 1, y: 0 });
        gsap.set(shapes, { y: 0 });
        gsap.set(letters, { yPercent: 0 });
        gsap.set(scrollHintIcon, { opacity: 1 });
        dock();
        if (!reduceMotion) {
            fadeScrollHint();
            setupLogoHover();
        }
        setupLogoClick();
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

    // ---------- Arrows: fly from below the screen, out past the top ----------
    // All arrows of one size move together as one layer, so they keep their
    // scattered layout: the whole layer starts below the screen and ends above it.
    const belowScreen = () => window.innerHeight + arrowBuffer;
    const aboveScreen = () => -(arrowsBox.offsetHeight + 48 + arrowBuffer); // 48 = biggest arrow

    function flyArrows() {
        const timeline = gsap.timeline();

        Object.entries(arrowDurations).forEach(([tier, duration]) => {
            const group = arrows.filter((arrow) => arrow.dataset.tier === tier);
            timeline.fromTo(
                group,
                { y: belowScreen, autoAlpha: 1 },
                { y: aboveScreen, duration, ease: arrowEase },
                0
            );
        });

        // They're all out of view now, so hide them for good.
        timeline.set(arrows, { autoAlpha: 0 });
        return timeline;
    }

    // ---------- Intro timeline ----------
    // 1. The logo shapes slide up: 4 -> 3 & 5 -> 2 & 6 -> 1 & 7
    const shape = (...numbers) => numbers.map((n) => shapes[n - 1]);

    gsap.timeline({
        defaults: { y: 0, duration: 0.8, ease: 'power4.out' },
        onComplete: playIntro,
    })
        .to(shape(4), {}, 0.1)
        .to(shape(3, 5), {}, 0.2)
        .to(shape(2, 6), {}, 0.25)
        .to(shape(1, 7), {}, 0.35);

    // 2. Then the logo flies up, the arrows fly past and the letters pop up.
    function playIntro() {
        dockStarted = true;
        const intro = gsap.timeline();

        intro.fromTo(
            logo,
            { scale: () => bigLogo().scale, y: () => bigLogo().y },
            { scale: 1, y: 0, duration: dockDuration, ease: introEase, onComplete: dock },
            0
        );

        intro.add(flyArrows(), arrowsDelay);

        const text = gsap.to(letters, {
            yPercent: 0,
            duration: letterDuration,
            stagger: letterStagger,
            ease: introEase,
        });
        intro.add(text, textDelay);

        intro.call(unlockScroll, null, textDelay + text.duration() * hintAt);
    }

    // 3. Show the scroll hint and let the user scroll.
    function unlockScroll() {
        delete document.documentElement.dataset.intro;
        const menuIsOpen = document.getElementById('menu-button')?.getAttribute('aria-expanded') === 'true';
        if (smoother && !menuIsOpen) smoother.paused(false);

        gsap.to(scrollHintIcon, { opacity: 1, duration: 0.8, ease: 'power1.out' });

        // The FMK logo and the menu button slide down into place from above the screen.
        // Each item starts just above the screen: measured once, before anything moves.
        const navItems = [...document.querySelectorAll('.navbar-logo, .navbar-menu-button')];
        const aboveScreen = navItems.map((item) => -(item.getBoundingClientRect().bottom + 10));
        gsap.fromTo(
            navItems,
            { y: (i) => aboveScreen[i], visibility: 'visible' },
            { y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }
        );
    }

    // ---------- Docked logo: hover scale + click to top ----------
    setupLogoHover();
    setupLogoClick();

    function setupLogoHover() {
        if (!canHover) return;
        const logoSvg = logo.querySelector('svg');
        const hoverEase = CustomEase.create('logoHover', 'M0,0 C0.16,1 0.3,1 1,1');

        logo.addEventListener('mouseenter', () => {
            if (isDocked) gsap.to(logoSvg, { scale: 1.05, duration: 0.4, ease: hoverEase, overwrite: 'auto' });
        });
        logo.addEventListener('mouseleave', () => {
            gsap.to(logoSvg, { scale: 1, duration: 0.4, ease: hoverEase, overwrite: 'auto' });
        });
    }

    function setupLogoClick() {
        logo.addEventListener('click', () => {
            if (!isDocked) return;
            if (smoother) {
                smoother.scrollTo(0, true);
            } else {
                window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            }
        });
    }
}
