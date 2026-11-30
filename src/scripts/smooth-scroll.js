import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (!reduceMotion && ScrollTrigger.isTouch !== 1) {
    ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: .6,
        effects: true,
    });
}

// Once every image has loaded the page has its final height,
// so all scroll animations re-measure their start and end points.
window.addEventListener('load', () => ScrollTrigger.refresh());