import TalentFMK from '../assets/images/events/talent-fmk.jpg';
import IdeathonUTB from '../assets/images/events/ideathon.jpg';
import GameJam from '../assets/images/events/gamejam.jpg';
import MeetAndGreet from '../assets/images/events/meet-and-greet.jpg';
import Bonfire from '../assets/images/events/bonfire.jpg';
import Creathon from '../assets/images/events/creathon.jpg';
import FMKDesignSelect from '../assets/images/events/fmk-design-select.jpg';
import KKO from '../assets/images/events/kko.jpg';
import SnidaneUTB from '../assets/images/events/snidane-utb.jpg';

// Events with a "url" get the button, the context cursor and the hover scale.
// Events without one are shown as plain cards.
// Events without a "description" show no text under the name.
export const events = [
    {
        photo: TalentFMK,
        name: 'Talent FMK',
        description: '24hodinová soutěž, ve které studenti FMK hledají kreativní řešení reálných zadání firem. V týmech rozvíjejí své nápady, konzultují je s odborníky a na závěr prezentují před porotou.',
        url: 'https://talentfmk.cz/',
    },
    {
        photo: IdeathonUTB,
        name: 'Ideathon UTB',
        description: '24hodinová soutěž, ve které studenti UTB v týmech hledají inovativní řešení výzev měst, institucí a organizací. Získávají zkušenosti, odborné konzultace i příležitost představit své nápady porotě.',
        url: 'https://ideathonutb.cz/',
    },
    {
        photo: Creathon,
        name: 'Creathon',
        description: 'Intenzivní 48hodinový designérský sprint, ve kterém multidisciplinární týmy studentů FMK hledají kreativní řešení konkrétních výzev. Pomocí design thinkingu proměňují nápady ve funkční prototypy.',
        url: 'https://creathon.cz/',
    },
    {
        photo: GameJam,
        name: 'Game Jam',
        description: 'Kreativní maraton, během kterého studenti a středoškoláci v týmech vytvářejí vlastní hry na zadané téma. Rozvíjejí kreativitu, spolupráci i praktické dovednosti v oblasti herního vývoje.',
    },
    {
        photo: MeetAndGreet,
        name: 'Meet & greet',
        description: 'Diskusní panely propojující studenty s profesionály z marketingu, designu a kreativních odvětví. Nabízejí inspiraci, zkušenosti z praxe, nové kontakty i prostor pro otevřenou diskusi.',
    },
    {
        photo: Bonfire,
        name: 'Bonfire@Zlín',
        description: 'Setkání herních vývojářů, studentů a fanoušků herního průmyslu. Nabízí inspirativní přednášky, sdílení zkušeností, prezentace projektů a prostor pro networking v herní komunitě.',
    },
    {
        photo: FMKDesignSelect,
        name: 'FMK Design Select',
        description: 'Kurátorský program podporující studenty FMK při zapojení do mezinárodních designových soutěží. Pomáhá s výběrem příležitostí, přihláškami i prezentací projektů a rozvojem portfolia.',
    },
    {
        photo: SnidaneUTB,
        name: 'Snídaně na UTB',
        description: 'Neformální networkingová setkání studentů, kteří chtějí rozvíjet své nápady a projekty, poznat inspirativní lidi a navázat nové kontakty. Prostor pro sdílení zkušeností, spolupráci i nové příležitosti.',
    },
    {
        photo: KKO,
        name: 'Základy podnikání v KKO',
        description: 'Prakticky zaměřený kurz, který propojuje kreativitu s podnikatelskými dovednostmi. Studenti získávají od odborníků z praxe základy podnikání, cenotvorby, marketingu, budování značky i ochrany duševního vlastnictví.',
    },
];
