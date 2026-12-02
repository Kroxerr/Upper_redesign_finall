import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

const canHover = window.matchMedia('(hover: hover)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Same timing as the previous site: 0.4s on cubic-bezier(.16, 1, .3, 1).
// It starts at full speed and brakes to a clean stop, in both directions.
const duration = 0.4;
const ease = CustomEase.create('hover', 'M0,0 C0.16,1 0.3,1 1,1');
const scaleAmount = 1.08;

// Dim, also from the previous site: the other items fade to 60% over 0.3s (CSS "ease").
const dimOpacity = 0.6;
const dimDuration = 0.3;
const dimEase = CustomEase.create('dim', 'M0,0 C0.25,0.1 0.25,1 1,1');

// Builds the roll inside the label: label > mask > roll > [text, copy]
// Inside the label, the mask's em spacing always matches the label's own font size.
function buildRoll(label) {
    const mask = document.createElement('span');
    mask.className = 'hover-mask';

    const roll = document.createElement('span');
    roll.className = 'hover-roll';

    const text = document.createElement('span');
    text.append(...label.childNodes);

    const copy = text.cloneNode(true);
    copy.className = 'hover-copy';
    copy.setAttribute('aria-hidden', 'true');

    roll.append(text, copy);
    mask.append(roll);
    label.append(mask);

    return roll;
}

const initialized = new WeakSet();

function setupElement(element) {
    let effects = element.dataset.hover.split(' ');

    // Reduced motion: no text roll. Dimming (only opacity) stays.
    // Scale stays only where data-hover has "keep" (buttons, logos, calendar rows), so event cards don't scale.
    if (reduceMotion) {
        effects = effects.filter((effect) => effect === 'dim' || (effect === 'scale' && effects.includes('keep')));
        if (effects.length === 0) return;
    }

    const label = effects.includes('text') ? element.querySelector('[data-hover-label]') : null;
    const roll = label ? buildRoll(label) : null;
    const scales = effects.includes('scale');
    const group = effects.includes('dim') ? element.closest('[data-hover-group]') : null;

    const dimOthers = () => {
        group.querySelectorAll('[data-hover~="dim"]').forEach((item) => {
            const opacity = item === element ? 1 : dimOpacity;
            gsap.to(item, { opacity, duration: dimDuration, ease: dimEase, overwrite: 'auto' });
        });
    };

    const enter = () => {
        if (roll) gsap.to(roll, { yPercent: -100, duration, ease, overwrite: 'auto' });
        if (scales) gsap.to(element, { scale: scaleAmount, duration, ease, overwrite: 'auto' });
        if (group) dimOthers();
    };

    const leave = () => {
        if (roll) gsap.to(roll, { yPercent: 0, duration, ease, overwrite: 'auto' });
        if (scales) gsap.to(element, { scale: 1, duration, ease, overwrite: 'auto' });
    };

    // A parent with [data-hover-trigger] (e.g. the whole video) can start the hover instead.
    const trigger = element.closest('[data-hover-trigger]') ?? element;
    trigger.addEventListener('mouseenter', enter);
    trigger.addEventListener('mouseleave', leave);

    element.addEventListener('focus', () => {
        if (element.matches(':focus-visible')) {
            enter();
        }
    });
    element.addEventListener('blur', leave);
}

// The dimmed items only come back when the pointer (or keyboard focus) leaves
// the whole group, so moving between two items doesn't flash everything bright.
function setupGroup(group) {
    const items = group.querySelectorAll('[data-hover~="dim"]');
    const restore = () => {
        gsap.to(items, { opacity: 1, duration: dimDuration, ease: dimEase, overwrite: 'auto' });
    };

    group.addEventListener('mouseleave', restore);
    group.addEventListener('focusout', (event) => {
        if (!group.contains(event.relatedTarget)) {
            restore();
        }
    });
}

// Sets up every [data-hover] inside root that isn't set up yet.
// Runs once for the whole page on load; call it again for elements added later.
export function initHover(root = document) {
    if (!canHover) return;

    root.querySelectorAll('[data-hover]').forEach((element) => {
        if (initialized.has(element)) return;
        initialized.add(element);
        setupElement(element);
    });

    root.querySelectorAll('[data-hover-group]').forEach((group) => {
        if (initialized.has(group)) return;
        initialized.add(group);
        setupGroup(group);
    });
}

initHover();
