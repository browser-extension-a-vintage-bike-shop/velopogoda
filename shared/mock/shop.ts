/**
 * ДЕМО-МАГАЗИН «Ретроспиця» — вигаданий магазин для тестування «Велопогоди».
 * Назва, товари й ціни вигадані. Щоб підключити справжній магазин,
 * замініть ці дані на API / фід магазину (структура типів лишається тією ж).
 */

export type CategoryId = 'rain' | 'wind' | 'cold' | 'light' | 'sun' | 'bikes' | 'parts';

export type ProductArt =
  | 'poncho' | 'fenders' | 'saddle-cover' | 'bag' | 'gaiters'
  | 'jacket' | 'buff' | 'vest'
  | 'gloves' | 'sweater' | 'hat' | 'tire'
  | 'lamp' | 'taillight' | 'reflective-vest' | 'clips'
  | 'glasses' | 'bottle' | 'cap'
  | 'bike' | 'saddle' | 'bell';

export type Product = {
  id: string;
  title: string;
  category: CategoryId;
  /** Ціна, ₴ */
  price: number;
  /** Стара ціна, ₴ — якщо є, товар зі знижкою */
  oldPrice?: number;
  inStock: boolean;
  art: ProductArt;
  short: string;
  description: string;
  specs: [string, string][];
};

export type Category = {
  id: CategoryId;
  title: string;
  /** Для якої погоди підбірка */
  weatherHint?: string;
  /** Колір плитки-ілюстрації */
  tint: string;
};

export const SHOP_INFO = {
  name: 'Ретроспиця',
  tagline: 'Вінтажні ровери та все для поїздки в будь-яку погоду',
  currency: '₴',
  delivery: 'Доставка по Україні 1–3 дні. За кордон не відправляємо.',
  demoNote: 'Демо-магазин для тестування розширення «Велопогода». Магазин, товари й ціни вигадані — замовлення не оформлюються.',
} as const;

/**
 * Перемикач для тестування: false — у магазині немає жодної знижки
 * (у «Велопогоді» кнопка стає «Усі товари магазину ↗»).
 */
export const SALE_ACTIVE = true;

export const CATEGORIES: Category[] = [
  { id: 'rain', title: 'Для дощу', weatherHint: 'дощ', tint: '#D6E2FB' },
  { id: 'wind', title: 'Від вітру', weatherHint: 'сильний вітер', tint: '#CDEDEE' },
  { id: 'cold', title: 'Для холоду', weatherHint: 'мороз, сніг, ожеледиця', tint: '#E3EEF9' },
  { id: 'light', title: 'Світло й видимість', weatherHint: 'туман, темрява', tint: '#E4DFD8' },
  { id: 'sun', title: 'Для сонця', weatherHint: 'сонце, спека', tint: '#FFE3B3' },
  { id: 'bikes', title: 'Вінтажні ровери', tint: '#E8DCC8' },
  { id: 'parts', title: 'Запчастини', tint: '#EDE6DA' },
];

export const PRODUCTS: Product[] = [
  // ---------- Дощ ----------
  {
    id: 'poncho-suhyi-shliakh', title: 'Дощовик-пончо «Сухий шлях»', category: 'rain', price: 990, oldPrice: 1290, inStock: true, art: 'poncho',
    short: 'Накриває і вас, і кермо',
    description: 'Просторе пончо з петлями для великих пальців — тримається на кермі й не надувається вітром. Складається в кишеню на грудях.',
    specs: [['Матеріал', 'нейлон з PU-покриттям'], ['Водостійкість', '5000 мм'], ['Вага', '290 г'], ['Розмір', 'універсальний']],
  },
  {
    id: 'kryla-retro', title: 'Крила «Ретро», хромовані', category: 'rain', price: 690, oldPrice: 890, inStock: true, art: 'fenders',
    short: 'Комплект на 28″ колеса',
    description: 'Металеві крила в класичному стилі. Захищають від бризок з-під коліс і пасують до вінтажної рами.',
    specs: [['Розмір коліс', '28″ / 700C'], ['Ширина', '45 мм'], ['Матеріал', 'сталь, хром'], ['Кріплення', 'дужки в комплекті']],
  },
  {
    id: 'chokhol-sidlo-visk', title: 'Чохол на сідло, вощена бавовна', category: 'rain', price: 260, oldPrice: 350, inStock: true, art: 'saddle-cover',
    short: 'Сідло сухе після стоянки',
    description: 'Чохол з вощеної бавовни на гумці. Надягається за секунду, зберігає шкіряне сідло від дощу.',
    specs: [['Матеріал', 'вощена бавовна'], ['Підходить', 'сідла шириною до 18 см'], ['Колір', 'оливковий']],
  },
  {
    id: 'sumka-bagazhnyk', title: 'Водонепроникна сумка на багажник', category: 'rain', price: 1290, oldPrice: 1650, inStock: true, art: 'bag',
    short: '20 л, зварні шви',
    description: 'Сумка-рулон зі зварними швами: ноутбук і змінний одяг лишаються сухими навіть у зливу.',
    specs: [['Об’єм', '20 л'], ['Кріплення', 'гачки на багажник'], ['Захист', 'IPX6'], ['Колір', 'темно-зелений']],
  },
  {
    id: 'gamashi', title: 'Гамаші непромокальні', category: 'rain', price: 720, inStock: true, art: 'gaiters',
    short: 'Захист взуття й штанів',
    description: 'Гамаші на липучці від щиколотки до коліна. Захищають взуття й штани від бризок.',
    specs: [['Матеріал', 'мембрана 3L'], ['Розміри', 'S–XL']],
  },

  // ---------- Вітер ----------
  {
    id: 'vitrivka-briz', title: 'Вітрівка «Бриз»', category: 'wind', price: 1890, oldPrice: 2400, inStock: true, art: 'jacket',
    short: 'Легка, складається в кишеню',
    description: 'Вітрозахисна куртка з подовженою спинкою та світловідбивним кантом. Не шурхотить і добре дихає.',
    specs: [['Матеріал', 'ripstop-нейлон'], ['Вага', '160 г'], ['Розміри', 'XS–XXL'], ['Колір', 'гірчичний']],
  },
  {
    id: 'baff-vovna', title: 'Бафф вовняний', category: 'wind', price: 290, oldPrice: 390, inStock: true, art: 'buff',
    short: 'Шия, обличчя або шапка',
    description: 'Безшовна труба з тонкої вовни мериноса. Гріє на вітрі та не пахне навіть після довгої поїздки.',
    specs: [['Матеріал', '100% меринос'], ['Розмір', '25 × 50 см']],
  },
  {
    id: 'zhylet-vitrozakhysnyi', title: 'Вітрозахисний жилет', category: 'wind', price: 1500, inStock: false, art: 'vest',
    short: 'Захист грудей без перегріву',
    description: 'Жилет з вітрозахисною передньою панеллю й сітчастою спиною.',
    specs: [['Матеріал', 'нейлон + сітка'], ['Розміри', 'S–XL']],
  },

  // ---------- Холод ----------
  {
    id: 'rukavytsi-karpaty', title: 'Вовняні рукавиці «Карпати»', category: 'cold', price: 490, oldPrice: 650, inStock: true, art: 'gloves',
    short: 'Шкіряна долоня для хвата',
    description: 'В’язані рукавиці з овечої вовни та шкіряними вставками на долоні — не ковзають по кермі.',
    specs: [['Матеріал', 'вовна, шкіра'], ['Розміри', 'S–L'], ['Температура', 'до −10 °C']],
  },
  {
    id: 'termokofta-merynos', title: 'Термокофта мериносова', category: 'cold', price: 1490, oldPrice: 1990, inStock: true, art: 'sweater',
    short: 'Базовий шар на мороз',
    description: 'Тонка кофта з мериносу: тримає тепло, відводить вологу й не натирає під рюкзаком.',
    specs: [['Матеріал', '100% меринос, 200 г/м²'], ['Розміри', 'XS–XXL']],
  },
  {
    id: 'shapka-pid-sholom', title: 'Шапка під шолом', category: 'cold', price: 450, inStock: true, art: 'hat',
    short: 'Тонка, закриває вуха',
    description: 'Тонка шапка, що вміщується під шолом і закриває вуха.',
    specs: [['Матеріал', 'фліс'], ['Розмір', 'універсальний']],
  },
  {
    id: 'shypovana-pokryshka', title: 'Шипована покришка 28″', category: 'cold', price: 890, oldPrice: 1100, inStock: true, art: 'tire',
    short: '120 шипів для льоду',
    description: 'Зимова покришка з твердосплавними шипами. Тримає на льоду й укоченому снігу.',
    specs: [['Розмір', '700 × 35C'], ['Шипи', '120 шт.'], ['Вага', '780 г']],
  },

  // ---------- Світло ----------
  {
    id: 'fara-dynamo', title: 'Фара «Динамо-класик»', category: 'light', price: 790, oldPrice: 980, inStock: true, art: 'lamp',
    short: 'Латунний корпус, USB-заряд',
    description: 'Ретро-фара з латунним корпусом і сучасним LED. Режим «туман» з розсіяним світлом.',
    specs: [['Яскравість', '300 лм'], ['Автономність', 'до 6 год'], ['Заряд', 'USB-C']],
  },
  {
    id: 'zadnii-lihtar', title: 'Задній ліхтар «Маяк»', category: 'light', price: 320, oldPrice: 420, inStock: true, art: 'taillight',
    short: 'Видно за 500 м',
    description: 'Яскравий задній ліхтар з датчиком гальмування: світить сильніше, коли ви сповільнюєтеся.',
    specs: [['Яскравість', '60 лм'], ['Режими', '4'], ['Заряд', 'USB-C']],
  },
  {
    id: 'svitlovidbyvnyi-zhylet', title: 'Світловідбивний жилет', category: 'light', price: 290, oldPrice: 390, inStock: true, art: 'reflective-vest',
    short: 'Помітність у тумані й темряві',
    description: 'Легкий сітчастий жилет зі світловідбивними смугами 360°.',
    specs: [['Матеріал', 'поліестер-сітка'], ['Розміри', 'M, XL']],
  },
  {
    id: 'klipsy-svitlovidbyvni', title: 'Світловідбивні кліпси на штани', category: 'light', price: 180, inStock: true, art: 'clips',
    short: 'Набір з 2 шт.',
    description: 'Пружні кліпси тримають штани подалі від ланцюга й світяться у фарах.',
    specs: [['У наборі', '2 шт.'], ['Колір', 'жовтий']],
  },

  // ---------- Сонце ----------
  {
    id: 'okuliary-aviator', title: 'Окуляри «Авіатор»', category: 'sun', price: 650, oldPrice: 890, inStock: true, art: 'glasses',
    short: 'Поляризація, UV400',
    description: 'Окуляри в металевій оправі з поляризованими лінзами — не сліплять відблиски асфальту.',
    specs: [['Лінзи', 'поляризовані, UV400'], ['Оправа', 'метал, золотий']],
  },
  {
    id: 'flyaga-retro', title: 'Фляга алюмінієва ретро', category: 'sun', price: 350, oldPrice: 450, inStock: true, art: 'bottle',
    short: '750 мл, коркова пробка',
    description: 'Алюмінієва фляга з корковою пробкою та тримачем на раму.',
    specs: [['Об’єм', '750 мл'], ['Матеріал', 'алюміній, корок'], ['Тримач', 'у комплекті']],
  },
  {
    id: 'kepka-velo', title: 'Кепка велосипедна бавовняна', category: 'sun', price: 390, inStock: true, art: 'cap',
    short: 'Класичний козирок',
    description: 'Бавовняна кепка з коротким козирком — від сонця під шоломом або без нього.',
    specs: [['Матеріал', 'бавовна'], ['Розмір', 'універсальний']],
  },

  // ---------- Ровери ----------
  {
    id: 'rover-turyst-1978', title: 'Ровер «Турист», 1978', category: 'bikes', price: 14500, inStock: true, art: 'bike',
    short: 'Відреставрований, 5 швидкостей',
    description: 'Класичний туристичний велосипед після повної реставрації: нова фарба, підшипники, покришки й трос.',
    specs: [['Рама', 'сталь, 58 см'], ['Передачі', '5'], ['Колеса', '28″'], ['Стан', 'реставрація 2026']],
  },
  {
    id: 'rover-dorozhnii', title: 'Дорожній ровер «Україна»', category: 'bikes', price: 8900, oldPrice: 9800, inStock: true, art: 'bike',
    short: 'Надійний міський класик',
    description: 'Дорожній велосипед з багажником і крилами. Перебрані втулки, нові гальмівні колодки.',
    specs: [['Рама', 'сталь, 56 см'], ['Передачі', '1'], ['Колеса', '28″']],
  },
  {
    id: 'shosenyk-start', title: 'Шосейник «Старт-шосе», 1985', category: 'bikes', price: 16900, inStock: false, art: 'bike',
    short: 'Для колекціонерів',
    description: 'Шосейний велосипед у колекційному стані з оригінальними наклейками.',
    specs: [['Рама', 'сталь, 57 см'], ['Передачі', '10'], ['Колеса', '28″']],
  },

  // ---------- Запчастини ----------
  {
    id: 'sidlo-shkiriane', title: 'Сідло шкіряне класичне', category: 'parts', price: 1900, oldPrice: 2300, inStock: true, art: 'saddle',
    short: 'Підлаштовується під вас',
    description: 'Шкіряне сідло на пружинах. За кілька сотень кілометрів набуває форми під вершника.',
    specs: [['Матеріал', 'шкіра, сталь'], ['Ширина', '17 см']],
  },
  {
    id: 'dzvinok-latunnyi', title: 'Дзвінок латунний', category: 'parts', price: 260, inStock: true, art: 'bell',
    short: 'Дзвінкий і довгий звук',
    description: 'Класичний латунний дзвінок на кермо 22,2 мм.',
    specs: [['Матеріал', 'латунь'], ['Кріплення', '22,2 мм']],
  },
];

// ---------- Хелпери ----------

export const isOnSale = (p: Product) => SALE_ACTIVE && p.oldPrice !== undefined && p.oldPrice > p.price;
export const discountPercent = (p: Product) => (isOnSale(p) ? Math.round((1 - p.price / p.oldPrice!) * 100) : 0);
export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id);
export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);
export const hasSaleIn = (category?: CategoryId) =>
  PRODUCTS.some((p) => isOnSale(p) && p.inStock && (!category || p.category === category));
export const formatPrice = (n: number) => `${n.toLocaleString('uk-UA')} ${SHOP_INFO.currency}`;
