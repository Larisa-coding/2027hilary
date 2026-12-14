export type HpOption = {
  id: string;
  text: string;
  color?: string;
};

type Shared = {
  id: string;
  prompt: string;
  image?: string;
  imageAlt?: string;
  hint: string;
  praise: string;
};

export type HpTask =
  | (Shared & { kind: 'choice'; options: HpOption[]; correctId: string })
  | (Shared & { kind: 'order'; steps: HpOption[] });

export const HP_TASKS: HpTask[] = [
  {
    kind: 'choice',
    id: 'hat',
    prompt: 'Что надевают на голову, чтобы выбрать факультет?',
    image: '/hp/hat.png',
    imageAlt: 'Синяя остроконечная шляпа и палочка',
    options: [
      { id: 'hat', text: 'Распределяющая шляпа' },
      { id: 'cauldron', text: 'Котёл' },
      { id: 'broom', text: 'Метла' },
    ],
    correctId: 'hat',
    hint: 'На картинке шляпа, не посуда и не метла.',
    praise: 'Шляпа кивает. Факультет где-то рядом.',
  },
  {
    kind: 'choice',
    id: 'wand',
    prompt: 'Что на картинке держит волшебник, когда колдует?',
    image: '/hp/wand.png',
    imageAlt: 'Тёмная волшебная палочка',
    options: [
      { id: 'wand', text: 'Волшебная палочка' },
      { id: 'spoon', text: 'Ложка' },
      { id: 'pencil', text: 'Обычный карандаш' },
    ],
    correctId: 'wand',
    hint: 'Она тонкая, деревянная и совсем не для супа.',
    praise: 'Палочка узнана. Можно махнуть ею в воздухе.',
  },
  {
    kind: 'choice',
    id: 'platform',
    prompt: 'Куда нужно пробежать, чтобы попасть на поезд?',
    image: '/hp/platform.jpg',
    imageAlt: 'Табличка платформы девять и три четверти на кирпичной стене',
    options: [
      { id: 'platform', text: 'В барьер платформы девять и три четверти' },
      { id: 'shop', text: 'В кассу за мороженым' },
      { id: 'taxi', text: 'В обычное такси у выхода' },
    ],
    correctId: 'platform',
    hint: 'Смотри на табличку. Там дробь, не мороженое.',
    praise: 'Барьер пропустил. Тележка уже катится.',
  },
  {
    kind: 'choice',
    id: 'owl',
    prompt: 'Кто приносит письма в школу волшебников?',
    image: '/hp/owl.jpg',
    imageAlt: 'Белая сова в сухой траве',
    options: [
      { id: 'owl', text: 'Сова' },
      { id: 'post', text: 'Обычный почтальон с сумкой' },
      { id: 'cat', text: 'Кот с колокольчиком' },
    ],
    correctId: 'owl',
    hint: 'На фото птица, которая умеет носить конверты.',
    praise: 'Сова села на подоконник. Письмо тёплое.',
  },
  {
    kind: 'order',
    id: 'trip',
    prompt: 'Расставь дорогу в школу по порядку.',
    steps: [
      { id: 'letter', text: 'Получить письмо' },
      { id: 'barrier', text: 'Пробежать в барьер' },
      { id: 'train', text: 'Сесть на поезд' },
      { id: 'castle', text: 'Доехать до замка' },
    ],
    hint: 'Сначала письмо. Замок — в самом конце.',
    praise: 'Дорога собрана. Поезд гудит вовремя.',
  },
  {
    kind: 'choice',
    id: 'castle',
    prompt: 'Куда приезжает поезд в конце?',
    image: '/hp/castle.jpg',
    imageAlt: 'Каменный замок на зелёном холме',
    options: [
      { id: 'school', text: 'В замок, где школа' },
      { id: 'pool', text: 'На городской бассейн' },
      { id: 'shop', text: 'В торговый центр' },
    ],
    correctId: 'school',
    hint: 'На фото башни, не витрины.',
    praise: 'Замок узнан. Окна уже светятся.',
  },
  {
    kind: 'choice',
    id: 'house',
    prompt: 'Какой факультет красный с золотом? Нажми его цвета.',
    options: [
      { id: 'lion', text: 'Красный и золотой', color: 'linear-gradient(90deg,#c43b3b,#e6c15a)' },
      { id: 'snake', text: 'Зелёный и серебро', color: 'linear-gradient(90deg,#1e6b45,#d5dde6)' },
      { id: 'eagle', text: 'Синий и бронза', color: 'linear-gradient(90deg,#2f6f9a,#c48a55)' },
      { id: 'badger', text: 'Жёлтый и чёрный', color: 'linear-gradient(90deg,#e6c15a,#2a241c)' },
    ],
    correctId: 'lion',
    hint: 'Ищи красный рядом с золотым.',
    praise: 'Красный с золотом. Верный факультет.',
  },
];
