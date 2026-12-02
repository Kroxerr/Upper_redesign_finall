// Photos live in public/events/ (on the server: the "events" folder).
// "photo" is just the file name in that folder. To change a photo, replace the file
// in that folder with a new one with the same name; no rebuild needed.
// Events with a "url" get the button, the context cursor and the hover scale.
// Events without one are shown as plain cards.
// Events without a "description" show no text under the name.
export const events = [
    {
        photo: 'talent-fmk.jpg',
        name: 'Talent FMK',
        description: '24hodinová soutěž, ve které studenti FMK hledají kreativní řešení reálných zadání firem. V týmech rozvíjejí své nápady, konzultují je s odborníky a na závěr prezentují před porotou.',
        url: 'https://talentfmk.cz/',
    },
    {
        photo: 'ideathon.jpg',
        name: 'Ideathon UTB',
        description: '24hodinová soutěž, ve které studenti UTB v týmech hledají inovativní řešení výzev měst, institucí a organizací. Získávají zkušenosti, odborné konzultace i příležitost představit své nápady porotě.',
        url: 'https://ideathonutb.cz/',
    },
    {
        photo: 'creathon.jpg',
        name: 'Creathon',
        description: 'Intenzivní 48hodinový designérský sprint, ve kterém multidisciplinární týmy studentů FMK hledají kreativní řešení konkrétních výzev. Pomocí design thinkingu proměňují nápady ve funkční prototypy.',
        url: 'https://creathon.cz/',
    },
    {
        photo: 'gamejam.jpg',
        name: 'Game Jam',
        description: 'Kreativní maraton, během kterého studenti a středoškoláci v týmech vytvářejí vlastní hry na zadané téma. Rozvíjejí kreativitu, spolupráci i praktické dovednosti v oblasti herního vývoje.',
    },
    {
        photo: 'meet-and-greet.jpg',
        name: 'Meet & greet',
        description: 'Diskusní panely propojující studenty s profesionály z marketingu, designu a kreativních odvětví. Nabízejí inspiraci, zkušenosti z praxe, nové kontakty i prostor pro otevřenou diskusi.',
    },
    {
        photo: 'bonfire.jpg',
        name: 'Bonfire@Zlín',
        description: 'Setkání herních vývojářů, studentů a fanoušků herního průmyslu. Nabízí inspirativní přednášky, sdílení zkušeností, prezentace projektů a prostor pro networking v herní komunitě.',
    },
    {
        photo: 'fmk-design-select.jpg',
        name: 'FMK Design Select',
        description: 'Kurátorský program podporující studenty FMK při zapojení do mezinárodních designových soutěží. Pomáhá s výběrem příležitostí, přihláškami i prezentací projektů a rozvojem portfolia.',
    },
    {
        photo: 'snidane-utb.jpg',
        name: 'Snídaně na UTB',
        description: 'Neformální networkingová setkání studentů, kteří chtějí rozvíjet své nápady a projekty, poznat inspirativní lidi a navázat nové kontakty. Prostor pro sdílení zkušeností, spolupráci i nové příležitosti.',
    },
    {
        photo: 'kko.jpg',
        name: 'Základy podnikání v KKO',
        description: 'Prakticky zaměřený kurz, který propojuje kreativitu s podnikatelskými dovednostmi. Studenti získávají od odborníků z praxe základy podnikání, cenotvorby, marketingu, budování značky i ochrany duševního vlastnictví.',
    },
];
