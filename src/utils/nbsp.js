// Czech typography: a one-letter word (a, i, k, o, s, u, v, z) must not stay alone at the end of a line.
// So the space after it becomes a non-breaking space ( ), which glues it to the next word.
// "v Praze" -> "v Praze"
const singleLetterWords = /(?<=^|[\s(„"])([aikosuvzAIKOSUVZ])[ \t\r\n]+/g;

export function nbsp(text) {
    return text.replace(singleLetterWords, '$1 ');
}

// The same for a whole HTML page: only the visible text changes.
// Skipped: tags and their attributes, comments, and the inside of <script>, <style>, <textarea>, <pre>, <code>.
const htmlParts = /(<!--[\s\S]*?-->|<(script|style|textarea|pre|code)\b[\s\S]*?<\/\2\s*>|<[^>]*>)|([^<]+)/gi;

export function nbspHtml(html) {
    return html.replace(htmlParts, (match, skipped, tagName, text) => (text ? nbsp(text) : match));
}
