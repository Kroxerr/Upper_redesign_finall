import Papa from 'papaparse';

const sheetUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSJjBTuMTMzE-_f8F6NJFRXXdTX67AnkaC__W8SheC6QpWOMLRdz8MXUR3_g09pZT2vmGCDyuVc6GZb/pub?gid=0&single=true&output=csv';

// Header of the tick-box column that hides „Bude oznámeno“.
// If no header starts with this text, the column right after „Odkaz“ is used.
const hideColumn = 'Skrýt';

const findKey = (row, column) => Object.keys(row).find((name) => name.startsWith(column));

const cell = (row, column) => {
    const key = findKey(row, column);
    return (key ? row[key] : '').trim();
};

function isTicked(row) {
    const keys = Object.keys(row);
    const key = findKey(row, hideColumn) ?? keys[keys.indexOf(findKey(row, 'Odkaz')) + 1];

    // Google exports a ticked box as "TRUE".
    return (row[key] ?? '').trim().toUpperCase() === 'TRUE';
}

export async function loadEvents() {
    const response = await fetch(sheetUrl);

    if (!response.ok) {
        throw new Error('Kalendář se nepodařilo načíst.');
    }

    const csv = await response.text();
    const { data } = Papa.parse(csv, { header: true, skipEmptyLines: true });

    return data.map((row) => ({
        date: cell(row, 'Datum'),
        end: cell(row, 'Do'),
        name: cell(row, 'Název'),
        place: cell(row, 'Místo'),
        url: cell(row, 'Odkaz'),
        hideTbd: isTicked(row),
    }));
}
