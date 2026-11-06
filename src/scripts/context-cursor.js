import { gsap } from 'gsap';

const cursor = document.querySelector('.context-cursor');
const label = document.querySelector('.context-cursor-text');
const canHover = window.matchMedia('(hover: hover)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The label floats this many pixels above the pointer instead of covering it.
const offsetY = 17;

if (cursor && label && canHover && !reduceMotion) {
    gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });

    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.3, ease: 'power3' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.3, ease: 'power3' });
    const tilt = gsap.quickTo(cursor, 'rotation', { duration: 0.5, ease: 'power3' });

    let mouseX = 0;
    let mouseY = 0;
    let previousX = 0;
    let hasPointer = false;
    let activeTrigger = null;

    const show = (trigger) => {
        activeTrigger = trigger;
        label.textContent = trigger.dataset.cursor;
        gsap.to(cursor, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    };

    const hide = () => {
        activeTrigger = null;
        gsap.to(cursor, { scale: 0, autoAlpha: 0, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
    };

    const check = (element) => {
        const trigger = element?.closest('[data-cursor]') ?? null;
        if (trigger === activeTrigger) return;

        if (trigger) {
            show(trigger);
        } else {
            hide();
        }
    };

    window.addEventListener('mousemove', (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;

        // On the very first move, jump straight to the pointer instead of flying in from the corner.
        if (!hasPointer) {
            gsap.set(cursor, { x: mouseX, y: mouseY - offsetY });
            previousX = mouseX;
            hasPointer = true;
        }

        moveX(mouseX);
        moveY(mouseY - offsetY);
        check(event.target);
    });

    // The pointer left the browser window.
    document.addEventListener('mouseout', (event) => {
        if (!event.relatedTarget) {
            hasPointer = false;
            if (activeTrigger) hide();
        }
    });

    // The window lost focus (alt-tab, clicking the address bar…).
    window.addEventListener('blur', () => {
        if (activeTrigger) hide();
    });

    // Every frame: tilt with the horizontal speed, and re-check what's under the pointer,
    // because scrolling moves content under a still mouse without firing mousemove.
    gsap.ticker.add(() => {
        const speedX = mouseX - previousX;
        previousX = mouseX;
        tilt(gsap.utils.clamp(-20, 20, speedX * 1.5));

        if (hasPointer) {
            check(document.elementFromPoint(mouseX, mouseY));
        }
    });
}
