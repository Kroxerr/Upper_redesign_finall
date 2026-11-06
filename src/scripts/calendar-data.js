import Papa from 'papaparse';

const sheetUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSH9g7W5Ys74-fVt8AOiWPbx8GwCmZFkLeJN2ziXekl9RANrc6PnnpB9gvJOFkF1B_Ar3qzEA2-pHuq/pub?output=csv';

const cell = (row, column) => {
    const key = Object.keys(row).find((name) => name.startsWith(column));
    return (key ? row[key] : '').trim();
};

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
    }));
}