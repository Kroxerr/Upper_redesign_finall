import { loadEvents } from './calendar-data.js';
import { groupByMonth } from './calendar-format.js';
import { nbsp } from '../utils/nbsp.js';
import { initHover } from './hover.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const isSafeLink = (url) => /^https?:\/\//i.test(url);

function createEvent(template, event) {
    const fragment = document.importNode(template.content, true);
    const link = fragment.querySelector('.calendar-item');

    fragment.querySelector('.date-name').textContent = event.dayName;
    fragment.querySelector('.date-number').textContent = event.dayNumber;
    fragment.querySelector('.event-name').textContent = nbsp(event.name);
    fragment.querySelector('.event-location').textContent = nbsp(event.place);

    if (isSafeLink(event.url)) {
        link.href = event.url;
        link.dataset.cursor = 'Přejít na událost'; // shown by the context cursor
    } else {
        // No link: a plain box, so no hover effect either.
        link.removeAttribute('target');
        link.removeAttribute('rel');
        link.removeAttribute('data-hover');
        fragment.querySelector('.external-link').remove();
    }

    return fragment;
}

function createMonth(monthTemplate, eventTemplate, month) {
    const fragment = document.importNode(monthTemplate.content, true);
    const list = fragment.querySelector('.calendar-events');

    fragment.querySelector('.calendar-month').textContent = month.label;

    for (const event of month.events) {
        list.append(createEvent(eventTemplate, event));
    }

    return fragment;
}

function showMessage(grid, status, headline, text) {
    const message = grid.querySelector('.calendar-empty');

    if (!message) {
        status.classList.remove('visually-hidden');
        status.textContent = headline ?? 'Momentálně nejsou naplánované žádné akce.';
        return;
    }

    if (headline) message.querySelector('.calendar-empty-headline').textContent = headline;
    if (text) message.querySelector('.calendar-empty-text').textContent = text;

    status.remove();
    message.hidden = false;
}

export async function renderCalendar() {
    const grid = document.querySelector('.calendar-grid');
    const status = document.querySelector('.calendar-status');
    const monthTemplate = document.getElementById('calendar-month-template');
    const eventTemplate = document.getElementById('calendar-event-template');

    if (!grid || !status || !monthTemplate || !eventTemplate) return;

    try {
        const months = groupByMonth(await loadEvents());

        if (months.length === 0) {
            showMessage(grid, status);
            return;
        }

        const cta = grid.querySelector('.calendar-cta');

        for (const month of months) {
            const monthElement = createMonth(monthTemplate, eventTemplate, month);

            if (cta) {
                cta.before(monthElement);
            } else {
                grid.append(monthElement);
            }
        }

        initHover(grid);
        status.remove();
    } catch {
        showMessage(grid, status, 'Kalendář se teď nepodařilo načíst', 'Zkuste to prosím později.');
    } finally {
        grid.querySelector('.calendar-skeleton')?.remove();
        ScrollTrigger.refresh();
    }
}