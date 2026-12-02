const weekday = new Intl.DateTimeFormat('cs-CZ', { weekday: 'short' });
const monthName = new Intl.DateTimeFormat('cs-CZ', { month: 'long' });

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const month = (date) => capitalize(monthName.format(date));

function parseDate(text) {
    const match = text.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
    if (!match) return null;

    const [, year, monthNumber, day] = match;

    return {
        date: new Date(Number(year), Number(monthNumber) - 1, day ? Number(day) : 1),
        announced: Boolean(day),
    };
}

function dayName(event) {
    if (!event.announced) return event.hideTbd ? '' : 'Bude oznámeno';

    const first = capitalize(weekday.format(event.date));
    if (!event.endDate) return first;

    return `${first}–${capitalize(weekday.format(event.endDate))}`;
}

function dayNumber(event) {
    if (!event.announced) return '';

    const start = event.date;
    const end = event.endDate;

    if (!end) return `${start.getDate()}.`;

    if (start.getMonth() === end.getMonth()) {
        return `${start.getDate()}.–${end.getDate()}.`;
    }

    // Crosses into another month: show the full dates, e.g. 29. 11.–1. 12.
    return `${start.getDate()}. ${start.getMonth() + 1}.–${end.getDate()}. ${end.getMonth() + 1}.`;
}

// Which month category the event belongs to.
function category(event) {
    const start = event.date;
    const end = event.endDate;
    const startKey = `${start.getFullYear()}-${start.getMonth()}`;

    // Only months given, spanning several months → e.g. "Září–Prosinec 2026"
    const spansMonths = !event.announced && end
        && (end.getFullYear() !== start.getFullYear() || end.getMonth() !== start.getMonth());

    if (!spansMonths) {
        return { key: startKey, label: `${month(start)} ${start.getFullYear()}` };
    }

    const label = start.getFullYear() === end.getFullYear()
        ? `${month(start)}–${month(end)} ${end.getFullYear()}`
        : `${month(start)} ${start.getFullYear()}–${month(end)} ${end.getFullYear()}`;

    return { key: `${startKey}_${end.getFullYear()}-${end.getMonth()}`, label };
}

export function groupByMonth(events) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const upcoming = events
        .map((event) => {
            const start = parseDate(event.date);
            if (!start) return null;

            const end = parseDate(event.end);
            const endDate = end && end.date > start.date ? end.date : null;

            return { ...event, date: start.date, announced: start.announced, endDate };
        })
        .filter((event) => event && event.name)
        .filter((event) => (event.endDate ?? event.date) >= (event.announced ? today : thisMonth))
        .sort((a, b) => a.date - b.date);

    const months = [];

    for (const event of upcoming) {
        const { key, label } = category(event);
        let group = months.find((item) => item.key === key);

        if (!group) {
            group = { key, label, events: [] };
            months.push(group);
        }

        group.events.push({
            ...event,
            dayName: dayName(event),
            dayNumber: dayNumber(event),
        });
    }

    return months;
}
