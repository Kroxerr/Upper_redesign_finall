const singleLetterWords = /(?<=^|[\s(„"])([aikosuvzAIKOSUVZ]) +/g;

export function nbsp(text) {
    return text.replace(singleLetterWords, '$1\u00A0');
}