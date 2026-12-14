import type { Question } from '../types';

/**
 * Facts checked 9 Dec 2026. Not invented.
 * McDavid: 1st overall, 2015 NHL entry draft, Edmonton — en.wikipedia.org/wiki/2015_NHL_entry_draft.
 * Crosby: Stanley Cup captain 2009, 2016, 2017 — records.nhl.com/awards/stanley-cup/winners.
 * Offside: both skates completely over the blue line — NHL rule 83.1, nhl.com.
 * Icing: puck sent from a team's own half beyond the opposing goal line — NHL rule 81.1, 2026-27 rulebook.
 * Makar: Norris Trophy (best defenseman) 2021-22 and 2024-25 — records.nhl.com Norris winners. 2025-26 winner is Zach Werenski.
 * Photos, stored locally, not hotlinked:
 * Connor McDavid (9525014410).jpg — m_kania, CC BY 2.0, Wikimedia Commons.
 * Crosby, Sidney.jpg — Elliot, CC BY 2.0, Wikimedia Commons.
 * Cale Makar playing with the Avalanche in 2020 (Quintin Soloviev) (cropped).jpg — Quintin Soloviev, CC BY-SA 4.0, Wikimedia Commons.
 */

export type CardKind = 'player' | 'rule';

export type PlayerCard = {
  id: string;
  kind: CardKind;
  name?: string;
  photo?: string;
  credit?: string;
  creditHref?: string;
  question: Question;
};

const option = (id: string, text: string) => ({ id, text });

const cardQuestion = (
  id: string,
  prompt: string,
  texts: [string, string, string, string],
  correctId: string,
  wrongHint: string,
  correctNote: string,
): Question => ({
  id,
  prompt,
  options: [option('a', texts[0]), option('b', texts[1]), option('c', texts[2]), option('d', texts[3])],
  correctId,
  wrongHint,
  correctNote,
});

export const PLAYER_CARDS: PlayerCard[] = [
  {
    id: 'mcdavid',
    kind: 'player',
    name: 'Коннор Макдэвид',
    photo: '/players/mcdavid.jpg',
    credit: 'Фото: m_kania, CC BY 2.0, Wikimedia Commons',
    creditHref: 'https://commons.wikimedia.org/wiki/File:Connor_McDavid_(9525014410).jpg',
    question: cardQuestion(
      'mcdavid-draft',
      'В каком году «Эдмонтон Ойлерс» выбрали Коннора Макдэвида под общим первым номером драфта НХЛ?',
      ['2012', '2014', '2015', '2017'],
      'c',
      'Юниорский драфт был раньше. Год, когда он уже был капитаном, — позже.',
      '«Эдмонтон Ойлерс» взяли Коннора Макдэвида первым номером драфта НХЛ в 2015 году.',
    ),
  },
  {
    id: 'offside',
    kind: 'rule',
    question: cardQuestion(
      'rule-offside',
      'Когда хоккеист в НХЛ считается в положении «вне игры» у синей линии?',
      [
        'Одна нога касается синей линии',
        'Шайба ударилась о борт',
        'Оба конька целиком за передним краем синей линии раньше шайбы',
        'Вратарь выехал из площади ворот',
      ],
      'c',
      'Касание самой синей линии ещё не вне игры. Смотри, где оба конька относительно шайбы.',
      'Вне игры — когда оба конька полностью за передним краем синей линии раньше шайбы. Касание линии оставляет игрока в игре.',
    ),
  },
  {
    id: 'crosby',
    kind: 'player',
    name: 'Сидни Кросби',
    photo: '/players/crosby.jpg',
    credit: 'Фото: Elliot, CC BY 2.0, Wikimedia Commons',
    creditHref: 'https://commons.wikimedia.org/wiki/File:Crosby,_Sidney.jpg',
    question: cardQuestion(
      'crosby-cups',
      'Сколько Кубков Стэнли Сидни Кросби выиграл капитаном «Питтсбурга»?',
      ['1', '2', '3', '5'],
      'c',
      'Он поднимал кубок капитаном не один раз. Пять — это уже другая история.',
      'Капитаном «Питтсбурга» Кросби выиграл Кубок Стэнли трижды: в 2009, 2016 и 2017 годах.',
    ),
  },
  {
    id: 'icing',
    kind: 'rule',
    question: cardQuestion(
      'rule-icing',
      'Что в правилах НХЛ называют пробросом?',
      [
        'Шайбу с своей половины посылают за линию ворот соперника',
        'Игрок забивает в пустые ворота',
        'Звено меняется на ходу, не дожидаясь свистка',
        'Шайба попадает в штангу и остаётся в игре',
      ],
      'a',
      'Это не взятие ворот и не замена. Следи, откуда шайбу отправили.',
      'Проброс — когда шайбу с своей половины посылают за линию ворот соперника.',
    ),
  },
  {
    id: 'makar',
    kind: 'player',
    name: 'Кейл Макар',
    photo: '/players/makar.jpg',
    credit: 'Фото: Quintin Soloviev, CC BY-SA 4.0, Wikimedia Commons',
    creditHref:
      'https://commons.wikimedia.org/wiki/File:Cale_Makar_playing_with_the_Avalanche_in_2020_(Quintin_Soloviev)_(cropped).jpg',
    question: cardQuestion(
      'makar-norris',
      'Какой трофей НХЛ дают лучшему защитнику сезона? Кейл Макар получал его в 2022 и 2025 годах.',
      ['Харт', 'Арт Росс', 'Норрис', 'Конн Смайт'],
      'c',
      'Харт — самому ценному, Арт Росс — лучшему бомбардиру. Речь о защитнике.',
      'Это трофей Норриса, лучшему защитнику. Кейл Макар выигрывал его в сезонах 2021/22 и 2024/25.',
    ),
  },
];
