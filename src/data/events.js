import TalentFMK from '/public/events/talent-fmk.jpg';
import IdeathonUTB from '/public/events/ideathon.jpg';
import GameJam from '/public/events/gamejam.jpg';
import MeetAndGreet from '/public/events/meet-and-greet.jpg';
import Bonfire from '/public/events/bonfire.jpg';
import Creathon from '/public/events/creathon.jpg';
import FMKDesignSelect from '/public/events/fmk-design-select.jpg';
import KKO from '/public/events/kko.jpg';
import SnidaneUTB from '/public/events/snidane-utb.jpg';

// Events with a "url" get the button, the context cursor and the hover scale.
// Events without one are shown as plain cards.
// Events without a "description" show no text under the name.
export const events = [
    {
        photo: TalentFMK,
        name: 'Talent FMK',
        description: 'Soutěž, kde mají studenti FMK 24 hodin na zpracování marketingového zadání od firem přímo z praxe. Poté studenti prezentují své nápady před talentovou radou, která vybere vítěze. Cílem soutěže je propojit studenty s firmami a nabídnout kreativní řešení, která mohou vést k pracovním příležitostem a stážím.',
        url: 'https://talentfmk.cz/',
    },
    {
        photo: IdeathonUTB,
        name: 'Ideathon UTB',
        description: '24hodinový workshop pro studenty UTB. Týmy řeší reálné výzvy institucí Zlínského kraje a na konci prezentují řešení porotě. Účastníci si odnáší zkušenost z praxe, spolupráci s institucemi a cenné profesní kontakty.',
        url: 'https://ideathonutb.cz/',
    },
    {
        photo: Creathon,
        name: 'Creathon',
        description: 'Creathon je intenzivní 48hodinový designérský sprint, ve kterém multioborové týmy studentů FMK UTB ve Zlíně hledají kreativní řešení konkrétní výzvy. Pomocí designérských metod a inovativních postupů vytvářejí reálný, hmatatelný a funkční prototyp.',
        url: 'https://creathon.cz/',
    },
    {
        photo: GameJam,
        name: 'Game Jam',
        description: 'Kreativní maraton, během kterého studenti a středoškoláci v týmech během 48 hodin vytvářejí počítačové hry na dané téma. Propojuje studenty různých oborů (zejména FMK a FAI), podporuje jejich kreativitu a spolupráci a umožňuje vyzkoušet si vývoj her v reálném čase. Pořádá ji Univerzita Tomáše Bati ve Zlíně (FMK a FAI) ve spolupráci s UPPER, Technologickým inovačním centrem Zlín a herními studii Polyperfect, Flying Rat Studio a Visiongame.cz.',
    },
    {
        photo: MeetAndGreet,
        name: 'Meet & greet',
        description: 'Diskusní panel, který slouží k setkávání marketérů a kreativců. Cílem je vytvořit platformu pro inspirativní debaty, výměnu znalostí a navazování kontaktů. Tato událost vznikla z potřeby propojit talentované lidi, kteří po studiích zůstali ve Zlíně a podílejí se na rozvoji lokálních značek.',
    },
    {
        photo: Bonfire,
        name: 'Bonfire@Zlín',
        description: 'Bonfire@Zlín je setkání herních vývojářů, jehož cílem je sjednotit lokální komunitu a podpořit sdílení znalostí v oboru. Akce nabízí inspirativní prezentace od odborníků z herního průmyslu a prostor pro neformální networking a diskuze. Pořádá ji UPPER – Centrum kreativních průmyslů a podnikání ve spolupráci s Fakultou multimediálních komunikací a Fakultou aplikované informatiky Univerzity Tomáše Bati ve Zlíně.',
    },
    {
        photo: FMKDesignSelect,
        name: 'FMK Design Select',
        description: 'FMK Design Select je kurátorovaný průvodce českými i mezinárodními designovými soutěžemi. Pomáhá vybrat výzvy, které dávají smysl pro tvé zaměření a ambice, a podpoří tě při přihlášení vlastních projektů. Nejde o honbu za cenami, ale o růst, zpětnou vazbu a silnější portfolio.',
    },
    {
        photo: SnidaneUTB,
        name: 'Snídaně na UTB',
        description: 'Snídaně na UTB je neformální ranní setkání lidí, kteří mají nápady, projekty nebo jen chuť poznat někoho nového. Po krátkém představení zajímavých projektů a pracovišť následuje volný networking, kde se dá najít spolupracovník, zpětná vazba nebo inspirace. Někdy stačí jeden rozhovor u kávy.',
    },
    {
        photo: KKO,
        name: 'Základy podnikání v KKO',
    },
];
