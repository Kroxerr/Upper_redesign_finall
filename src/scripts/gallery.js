import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// How it works: each photo travels from the bottom of the screen to the top while you scroll.
// It's small at the bottom, full size in the middle, small again at the top (a sine curve).
// Distances are in px of scrolling.
const settings = {
    desktop: {
        stagger: 200,     // scroll between two photos starting. Smaller = more photos on screen at once
        journey: 1500,    // scroll for one photo to go from bottom to top. Bigger = slower photos
        curve: 0.16,      // how far a photo swings sideways in the middle (0.16 = 16% of screen width). 0 = straight up
        curveRandom: 0.5, // how different the swings are from photo to photo (0 = all the same)
        edge: 0.1,        // how far from the screen edge the photos start and end (0.1 = 10% of half the screen)
        lead: 1200,       // the photos start moving this long BEFORE the gallery pins, so it's not empty when it arrives
        endAt: 0.5,       // where on screen the gallery unpins (0.5 = halfway)
    },
    // Tablet and phone: straight up the middle, one by one.
    // About half the scroll of before (5450px instead of 10700px), photos a bit closer together.
    phone: {
        stagger: 250,
        journey: 700,
        curve: 0,
        curveRandom: 0,
        edge: 0.1,
        lead: 350,
        endAt: 0.5,
    },
    ease: 'none',
    scrub: 0.2,
};

const random = (i) => {
    const x = Math.sin((i + 1) * 12.9898) * 43758.5453;
    return x - Math.floor(x);
};

const stage = document.querySelector('.gallery-stage');
const section = stage?.closest('.gallery');
const items = gsap.utils.toArray('.gallery-item');

function createGallery(screen) {
    const ease = gsap.parseEase(settings.ease);
    const total = screen.stagger * (items.length - 1) + screen.journey;

    const offsets = items.map((_, i) => {
        const side = i % 2 === 0 ? 1 : -1;
        const variation = 1 + screen.curveRandom * (random(i) * 2 - 1);
        return side * screen.curve * variation;
    });

    let travel = 0;

    const measure = () => {
        travel = (stage.clientHeight / 2) * (1 - screen.edge);
    };

    const render = (progress) => {
        if (!Number.isFinite(progress) || !Number.isFinite(travel)) return;

        const scrolled = progress * total;

        items.forEach((item, i) => {
            const local = gsap.utils.clamp(0, 1, (scrolled - i * screen.stagger) / screen.journey);
            const eased = ease(local);
            const size = Math.sin(eased * Math.PI);

            gsap.set(item, {
                x: offsets[i] * window.innerWidth * size,
                y: travel * (1 - 2 * eased),
                scale: size,
            });
        });
    };

    const state = { progress: 0 };

    gsap.set(items, { xPercent: -50, yPercent: -50, zIndex: (i) => i });
    measure();
    render(0);

    const trail = () =>
        stage.offsetHeight
        + parseFloat(getComputedStyle(section).paddingBottom)
        - window.innerHeight * screen.endAt;

    ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: () => `+=${Math.max(total - screen.lead - trail(), 0)}`,
        pin: true,
    });

    gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: () => render(state.progress),
        scrollTrigger: {
            trigger: stage,
            start: () => `top top+=${screen.lead}`,
            end: () => `+=${total}`,
            scrub: settings.scrub,
            invalidateOnRefresh: true,
            onRefresh: () => {
                measure();
                render(state.progress);
            },
        },
    });
}

// Unpacks (decodes) the photos in the background about one screen before the gallery,
// so the phone doesn't have to do it mid-animation. One photo at a time, to spread the work.
function decodeAhead() {
    ScrollTrigger.create({
        trigger: section,
        start: () => `top bottom+=${window.innerHeight}`,
        once: true,
        onEnter: async () => {
            for (const image of stage.querySelectorAll('img')) {
                await image.decode().catch(() => {});
            }
        },
    });
}

if (stage && section && items.length) {
    decodeAhead();

    gsap.matchMedia().add(
        {
            phone: '(width < 1024px)', // tablet and phone
            desktop: '(width >= 1024px)',
            reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
            const { phone, reduceMotion } = context.conditions;
            if (reduceMotion) return;

            createGallery(phone ? settings.phone : settings.desktop);
        }
    );
}
