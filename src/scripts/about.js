import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, CustomEase);

const cards = gsap.utils.toArray('.about .card');
const stack = document.querySelector('.about-stack');
const heading = document.querySelector('.about-heading');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;

// Each card's final spot: how much lower it sits (y, px) and its tilt (degrees).
const cardRest = [
    { y: 0, rotation: -4 },
    { y: 16, rotation: -1 },
    { y: 40, rotation: 10 },
];
const cardsExtraDrop = 300; // px the cards start further below the screen

// The heading's big starting size = the section headline size (--section-size).
// It's measured, then shown with scale, so it can shrink smoothly to its small size.
function headingStartScale() {
    const smallSize = parseFloat(getComputedStyle(heading).fontSize);
    heading.style.fontSize = 'var(--section-size)';
    const bigSize = parseFloat(getComputedStyle(heading).fontSize);
    heading.style.fontSize = '';
    return bigSize / smallSize;
}

// Runs with reduced motion too: the cards only move as fast as you scroll.
if (cards.length && stack && heading) {
    // matchMedia runs the right version for the screen size, and cleans up
    // the other one by itself when the window crosses 1024px.
    gsap.matchMedia().add(
        { isStatic: '(max-width: 1023px)', isDesktop: '(min-width: 1024px)' }, // static = tablet and phone
        (context) => {
            // Tablet and phone: every card fades up when it scrolls into view.
            if (context.conditions.isStatic) {
                cards.forEach((card) => {
                    gsap.from(card, {
                        y: 60,
                        opacity: 0,
                        duration: 0.8,
                        ease: 'power3.out',
                        scrollTrigger: { trigger: card, start: 'top 80%', once: true },
                    });
                });
                return;
            }

            // Desktop. Heading starts big, in the middle of the screen.
            const stackTop = stack.getBoundingClientRect().top;
            const headingBox = heading.getBoundingClientRect();
            const headingStartY = window.innerHeight / 2 - (headingBox.top - stackTop + headingBox.height / 2);
            gsap.set(heading, { x: 0, xPercent: -50, y: headingStartY, scale: headingStartScale() });

            // Cards start below the screen, flat (rotation 0).
            cards.forEach((card) => {
                const offsetInStack = card.getBoundingClientRect().top - stackTop;
                gsap.set(card, { y: window.innerHeight - offsetInStack + 20 + cardsExtraDrop, rotation: 0 });
            });

            const timeline = gsap.timeline({
                scrollTrigger: {
                    trigger: '.about',
                    start: 'top top',
                    end: 'bottom bottom',
                    pin: stack,
                    scrub: true,
                },
            });

            // The heading shrinks up to its spot while card 1 comes in.
            timeline.to(heading, { y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, 0);

            // Back to back: card 2 starts the moment card 1 lands.
            cards.forEach((card, i) => {
                timeline.to(card, { ...cardRest[i], duration: 0.6, ease: 'power3.out' }, i * 0.6);
            });

            timeline.to({}, { duration: 0.04 }); // tiny pause after the last card
        }
    );
}

// Cards with a link (2 and 3) grow a little on hover. Card 1 isn't a link, so it doesn't.
if (canHover && !reduceMotion) {
    const hoverEase = CustomEase.create('cardHover', 'M0,0 C0.16,1 0.3,1 1,1');

    cards.filter((card) => card.querySelector('a')).forEach((card) => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, { scale: 1.02, duration: 0.4, ease: hoverEase, overwrite: 'auto' });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, { scale: 1, duration: 0.4, ease: hoverEase, overwrite: 'auto' });
        });
    });
}
