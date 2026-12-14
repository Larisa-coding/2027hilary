export type SpellPrompt = {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctId: string;
  hint: string;
  praise: string;
};

export const SPELLS: SpellPrompt[] = [
  {
    id: 'lift',
    prompt: 'Сквиш увяз в снегу. Какое заклинание его вытащит?',
    options: [
      { id: 'up', text: 'Сквишиус Поднимиус' },
      { id: 'spike', text: 'Колючиус Торчиус' },
      { id: 'boom', text: 'Громкус Бабахус' },
    ],
    correctId: 'up',
    hint: 'Нужно мягкое слово. Без колючек и грома.',
    praise: 'Сквиш выпрыгнул и сел в ладонь.',
  },
  {
    id: 'light',
    prompt: 'Окошко погасло. Чем зажечь лунный свет?',
    options: [
      { id: 'light', text: 'Лунус Светиус' },
      { id: 'dark', text: 'Тьмус Ещёус' },
      { id: 'snow', text: 'Снегус Вглазаус' },
    ],
    correctId: 'light',
    hint: 'Свет зажигают светом.',
    praise: 'Окошко снова тёплое и розовое.',
  },
];

export const CATCH_GOAL = 6;
