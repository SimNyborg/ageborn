/**
 * Name tables (DESIGN A6.1 auto profile names, A7.4 procedural AI Commanders, A7.1 the simulated online
 * players of the Ladder).
 *
 * AI Commander names always carry the prefix "AI · " (A7.1, A7.4), for example "AI · Hester Powdermonkey".
 * A Commander belongs to one of the war's ages: a given name of that time and a job of that age's world,
 * by the same method as the cards (queue item 55, T-C8: the old syllable tables made generator names such
 * as "Velwyn Stormfang"). Names are proper nouns and are not translated; the prefix stays the same in
 * every language because the AI label must never be lost. Names already stored in saves and replays are
 * plain strings, so they load and show as they were.
 *
 * The online tables build gamer tags for the players the Ladder's simulated matchmaking finds (owner
 * decision 2026-10-07): "SwiftOtter", "Kenji_77", "sleepy_yak", "SirPancake". Our own family-friendly
 * words and common given names only: no surnames (so never a real person), no celebrity's single name,
 * no brand, no General's name, no AI or staff words, and no number that is a rude or hateful code
 * (`src/meta/test/onlinePlayer.test.ts` checks every list and thousands of generated tags).
 */
import type { AgeId } from '@/contracts/ids';
import { randInt, sfc32Next, type Sfc32State } from '@/core/rng';
import { AGE_ORDER } from './ages';
import type { NameTables, OnlineNameTables } from './types';

const ONLINE: OnlineNameTables = {
  adjectives: [
    'Swift', 'Brave', 'Lucky', 'Sneaky', 'Mighty', 'Tiny', 'Jolly', 'Sleepy', 'Turbo', 'Mega', 'Hyper', 'Silent',
    'Rusty', 'Shiny', 'Fuzzy', 'Crispy', 'Golden', 'Wild', 'Happy', 'Clever', 'Bold', 'Quick', 'Little', 'Cosmic',
    'Frosty', 'Sunny', 'Stormy', 'Misty', 'Lazy', 'Noble', 'Rapid', 'Steady', 'Spicy', 'Salty', 'Bouncy', 'Dizzy',
    'Fancy', 'Humble', 'Mellow', 'Nimble', 'Plucky', 'Quiet', 'Rowdy', 'Witty', 'Zesty', 'Atomic', 'Pixel', 'Neon',
    'Lunar', 'Crimson', 'Azure', 'Silver', 'Velvet', 'Mystic', 'Frozen', 'Electric', 'Crunchy', 'Snappy', 'Speedy',
    'Cheeky', 'Giddy', 'Breezy', 'Gentle', 'Wobbly',
  ],
  nouns: [
    'Otter', 'Badger', 'Falcon', 'Lynx', 'Panda', 'Koala', 'Gecko', 'Yak', 'Moose', 'Puffin', 'Narwhal', 'Hedgehog',
    'Turtle', 'Raven', 'Owl', 'Tiger', 'Fox', 'Hawk', 'Walrus', 'Lemur', 'Llama', 'Ferret', 'Beaver', 'Heron',
    'Penguin', 'Dolphin', 'Squirrel', 'Parrot', 'Toucan', 'Jaguar', 'Goblin', 'Wizard', 'Pilot', 'Viking', 'Pirate',
    'Builder', 'Chef', 'Baker', 'Anchor', 'Lantern', 'Rocket', 'Thunder', 'Ember', 'Cloud', 'River', 'Meadow',
    'Cactus', 'Maple', 'Acorn', 'Pancake', 'Waffle', 'Noodle', 'Mango', 'Pickle', 'Muffin', 'Biscuit', 'Dumpling',
    'Pretzel', 'Cocoa', 'Taco', 'Mochi', 'Nacho', 'Bagel', 'Turnip', 'Kiwi', 'Peach', 'Neko', 'Kuma', 'Sora', 'Lobo',
    'Gato', 'Tigre', 'Volpe', 'Kettu', 'Ulv', 'Kitsune', 'Blaze', 'Bard', 'Jester', 'Sprout', 'Dragon',
  ],
  given: [
    { flags: ['dk', 'se', 'no', 'fi', 'is', 'fo', 'gl'], names: ['Lars', 'Freja', 'Mikkel', 'Sofie', 'Emil', 'Ida', 'Nils', 'Astrid', 'Oskar', 'Linnea', 'Aksel', 'Sigrid', 'Eero', 'Aino', 'Bjorn', 'Saga', 'Rasmus', 'Elin', 'Tove', 'Malthe'] },
    { flags: ['gb', 'gb_eng', 'gb_sct', 'ie', 'us', 'ca', 'au', 'nz'], names: ['Ollie', 'Jack', 'Amelia', 'Ella', 'Finn', 'Liam', 'Noah', 'Ava', 'Mia', 'Zoe', 'Riley', 'Jamie', 'Charlie', 'Leo', 'Max', 'Ruby', 'Isla', 'Archie', 'Mason', 'Harper'] },
    { flags: ['de', 'at', 'ch', 'nl', 'be', 'lu'], names: ['Lukas', 'Jonas', 'Lena', 'Hanna', 'Felix', 'Mila', 'Daan', 'Sem', 'Fleur', 'Noor', 'Jens', 'Anouk', 'Paul', 'Emma', 'Lotte', 'Timo'] },
    { flags: ['fr', 'be', 'ch', 'lu', 'ca'], names: ['Hugo', 'Louis', 'Chloe', 'Ines', 'Jules', 'Manon', 'Lea', 'Theo', 'Camille', 'Nathan', 'Lina', 'Enzo'] },
    { flags: ['it', 'es', 'pt'], names: ['Luca', 'Giulia', 'Matteo', 'Sofia', 'Mateo', 'Lucia', 'Pablo', 'Alba', 'Diego', 'Marta', 'Tiago', 'Rui', 'Beatriz', 'Marco', 'Chiara', 'Alvaro'] },
    { flags: ['pl', 'cz', 'hu', 'ee', 'lv', 'lt', 'ua', 'ro', 'bg'], names: ['Kuba', 'Zosia', 'Piotr', 'Ola', 'Tomas', 'Bence', 'Mihai', 'Ioana', 'Taras', 'Andrei', 'Elena', 'Marek', 'Lenka', 'Jakub', 'Karlis', 'Ieva', 'Nika', 'Bogdan'] },
    { flags: ['gr', 'tr'], names: ['Nikos', 'Eleni', 'Yannis', 'Elif', 'Emre', 'Deniz', 'Kaan', 'Zeynep', 'Ece', 'Selin', 'Kostas', 'Dimitra'] },
    { flags: ['jp'], names: ['Kenji', 'Yuki', 'Haruto', 'Aiko', 'Ren', 'Hana', 'Riku', 'Mio', 'Daichi', 'Yuna', 'Kaito', 'Akari'] },
    { flags: ['kr'], names: ['Minjun', 'Jiwoo', 'Seojun', 'Hyun', 'Doyun', 'Haeun', 'Seoyeon', 'Jihun'] },
    { flags: ['in'], names: ['Arjun', 'Priya', 'Rohan', 'Anaya', 'Kiran', 'Neel', 'Isha', 'Aarav', 'Diya', 'Kabir', 'Meera'] },
    { flags: ['th', 'vn', 'id'], names: ['Niran', 'Ploy', 'Minh', 'Linh', 'Bao', 'Anh', 'Putri', 'Budi', 'Dewi', 'Rizky', 'Tuan', 'Ayu'] },
    { flags: ['br', 'ar', 'cl', 'co'], names: ['Joao', 'Lucas', 'Gabriel', 'Ana', 'Bia', 'Thiago', 'Valentina', 'Camila', 'Santi', 'Juli', 'Mati', 'Nico', 'Duda', 'Caio'] },
    { flags: ['za', 'ng', 'gh', 'jm'], names: ['Thabo', 'Lerato', 'Sipho', 'Ayo', 'Chidi', 'Ngozi', 'Tunde', 'Kofi', 'Ama', 'Kwame', 'Akua', 'Shanice', 'Andre', 'Imani', 'Zola', 'Femi'] },
  ],
  numbers: [
    '1', '2', '3', '4', '5', '7', '9', '10', '11', '12', '13', '17', '19', '21', '22', '23', '24', '27', '29', '31', '33',
    '42', '44', '47', '55', '64', '70', '71', '73', '77', '90', '99', '100', '101', '123', '202', '247', '300', '321',
    '404', '500', '512', '777', '909', '999', '2003', '2005', '2007', '2009', '2010', '2011', '2012', '2013', '2015',
    '2016', '2017', '2019', '01', '03', '05', '07', '09',
  ],
  titles: ['Sir', 'Lady'],
  blocked: [
    'fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'slut', 'whore', 'bastard', 'piss', 'fag', 'nigg', 'retard',
    'nazi', 'hitler', 'kkk', 'rape', 'porn', 'sex', 'nude', 'boob', 'butt', 'kill', 'dead', 'death', 'blood', 'hate',
    'drug', 'weed', 'damn', 'hell', 'crap', 'arse', 'anal', 'cum', 'tit', 'poo', 'wtf', 'ass', 'gun', 'bomb',
  ],
  maxLength: 14,
  trophySpread: 80,
  // Queue item 9 (design item9-item1 6.6): a found player's rank (lowest, usual, highest) by arena, from the trophy
  // curve plus War Path and Daily wins; `tools/economy.ts` checks the usual rank against the engaged player's.
  rankBands: [
    [1, 2, 5],
    [2, 4, 8],
    [4, 6, 12],
    [5, 7, 16],
    [6, 9, 20],
    [7, 10, 24],
    [8, 11, 30],
    [9, 13, 40],
  ],
  frameOddsBp: { army: 6000, older: 2000, codex: 1200, none: 800 },
};

export const names: NameTables = {
  aiPrefix: 'AI · ',
  // A given name of the age's time and a job of its world (T-C8). No General's name, no famous single name
  // (no Pebbles beside a Flintknapper, no Percy on the railway), nothing a real person is likely to carry
  // as a full name: the surnames are jobs, not family names. At most 21 letters with the space.
  commanders: {
    stone: {
      given: ['Burr', 'Clod', 'Grub', 'Nettle', 'Cobble', 'Tuft', 'Bramble', 'Sedge', 'Twig', 'Gravel'],
      surnames: ['Flintknapper', 'Bonecarver', 'Berrypicker', 'Cavepainter', 'Hidescraper', 'Tarwader', 'Rocklobber', 'Firekeeper', 'Snailherder', 'Mammothwasher'],
    },
    bronze: {
      given: ['Damon', 'Thea', 'Lykos', 'Kassia', 'Melia', 'Phila', 'Doros', 'Agathe', 'Ianthe', 'Xanthe'],
      surnames: ['Olivepresser', 'Oarpuller', 'Figpicker', 'Potpainter', 'Goatherd', 'Laurelweaver', 'Shieldpainter', 'Tinhauler', 'Amphoramaker', 'Grapetreader'],
    },
    medieval: {
      given: ['Hob', 'Wat', 'Agnes', 'Maud', 'Osbert', 'Alys', 'Piers', 'Mabel', 'Edric', 'Hawise'],
      surnames: ['Moatdigger', 'Bellringer', 'Crowscarer', 'Ratcatcher', 'Wallpatcher', 'Pikewright', 'Thatchmender', 'Ploughwright', 'Woolcarder', 'Alebrewer'],
    },
    gunpowder: {
      given: ['Hester', 'Silas', 'Prudence', 'Jasper', 'Tobias', 'Ezra', 'Lettice', 'Gideon', 'Mercy', 'Abigail'],
      surnames: ['Powdermonkey', 'Fusecutter', 'Shotcaster', 'Barrelroller', 'Wigpowderer', 'Gunswabber', 'Mastclimber', 'Ropemaker', 'Flagwaver', 'Matchlighter'],
    },
    industrial: {
      given: ['Edna', 'Wilfred', 'Florrie', 'Horace', 'Ethel', 'Cyril', 'Elsie', 'Stanley', 'Herbert', 'Violet'],
      surnames: ['Coalheaver', 'Rivetwright', 'Chimneysweep', 'Cogsmith', 'Railspiker', 'Boilerstoker', 'Gasfitter', 'Mudlark', 'Steamfitter', 'Bobbinwinder'],
    },
    modern: {
      given: ['Doris', 'Reg', 'Mavis', 'Norman', 'Betty', 'Arthur', 'Joyce', 'Ron', 'Peggy', 'Len'],
      surnames: ['Spudpeeler', 'Sandbagger', 'Codebreaker', 'Morsetapper', 'Mapfolder', 'Chutepacker', 'Brassbuffer', 'Jeepmender', 'Trenchdigger', 'Teabrewer'],
    },
    future: {
      given: ['Arlo', 'Wren', 'Juno', 'Rowan', 'Indie', 'Bodhi', 'Milo', 'Ivy', 'Otis', 'Kit'],
      surnames: ['Dronewrangler', 'Packetsniffer', 'Pixelpusher', 'Bugfixer', 'Domewasher', 'Railgreaser', 'Cableminder', 'Fanduster', 'Lagchaser', 'Holopolisher'],
    },
    cosmic: {
      given: ['Gus', 'Sally', 'Hank', 'Chet', 'Earl', 'Lou', 'Vern', 'Fay', 'Dottie', 'Joanie'],
      surnames: ['Moonduster', 'Craterfiller', 'Fuelpumper', 'Hatchsealer', 'Capsulepacker', 'Helmetbuffer', 'Antennabender', 'Gantrypainter', 'Finpolisher', 'Dishpointer'],
    },
  },
  // A6.1 (item 55 audit 2, ui-8): a new player's first name belongs to the first age, like a camp's byname, and
  // carries no digits (an offline game has no handle to keep unique). A trait, a mark or a place, never a job (the
  // AI Commanders' surnames are jobs) and never a General's or a Commander's name; title and byname fit in 16 letters.
  player: {
    titles: ['Chief', 'Elder', 'Scout'],
    bynames: [
      'Flintfoot', 'Longstride', 'Mudtoes', 'Antlerhat', 'Bonecomb', 'Owlshout', 'Barefoot', 'Twohills', 'Elkcaller',
      'Stonepot', 'Greyfur', 'Ochrehand', 'Reedboat', 'Snowtrack', 'Sparkstone', 'Fishtrap', 'Thornbush', 'Loudsnore',
      'Wolfsong', 'Deepcave', 'Flatrock', 'Duckcall', 'Saltlick', 'Ashbrow',
    ],
  },
  online: ONLINE,
};

function draw(state: Sfc32State, items: readonly string[]): string {
  return items[randInt(state, items.length)] ?? '';
}

/**
 * A procedural AI Commander name with the AI prefix, drawn from `state`: one of the war's `ages` (every age
 * when none are given), then a given name and a surname of that age. It advances `state` by 4 draws, as
 * the syllable names did, so the rest of a seed's opponent (its level roll and favourite card) is drawn
 * exactly as before and only the name is new.
 */
export function commanderName(state: Sfc32State, t: NameTables = names, ages: readonly AgeId[] = AGE_ORDER): string {
  const pool = ages.length > 0 ? ages : AGE_ORDER;
  const age = pool[randInt(state, pool.length)] ?? 'stone';
  const table = t.commanders[age];
  const given = draw(state, table.given);
  const surname = draw(state, table.surnames);
  // The fourth draw of the old four-part names, spent so the draws after the name stay where they were.
  sfc32Next(state);
  return `${t.aiPrefix}${given} ${surname}`;
}

/** An auto-generated profile name such as "Chief Flintfoot" (A6.1), drawn from `state` (advances it by 2 draws). */
export function playerName(state: Sfc32State, t: NameTables = names): string {
  const title = draw(state, t.player.titles);
  const byname = draw(state, t.player.bynames);
  return `${title} ${byname}`;
}
