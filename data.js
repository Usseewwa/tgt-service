// ==========================================
// СТАТИЧЕСКИЕ СПРАВОЧНИКИ И БАЗА
// ==========================================

// --- Склад: каталог техники (модели, которые обслуживаем) ---
const appliances = [
    { 
        id: 'R101-200', 
        name: 'Электрический кухонный комбайн 9 в 1 R101-200, 1500 Вт', 
        img: 'https://mns-basket-cdn-03.geobasket.net/vol2549/part254927/254927148/images/big/1.webp' 
    }
];

// --- Справочник: бренды ---
let brandsDB = [
    { 
        id: 1, name: 'RAGEX', archived: false, 
        img: 'https://mns-basket-cdn-03.geobasket.net/vol2549/part254927/254927148/images/big/1.webp' 
    },
    { 
        id: 2, name: 'BOSCH', archived: true, 
        img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp' 
    }
];

// --- Справочник: модели техники с деталями ---
let modelsDB = [
    { 
        id: 1, brandId: 1, sku: 'R101-200', 
        name: 'Кухонный комбайн 9 в 1 RAGEX, цвет 201', 
        archived: false,
        img: 'https://mns-basket-cdn-03.geobasket.net/vol2549/part254927/254927148/images/big/1.webp',
        parts: [
            { id: 101, article: 'R-101-32', name: 'Редуктор для кухонного комбайна', img: 'https://mns-basket-cdn-02.geobasket.net/vol10561/part1056176/1056176429/images/c516x688/1.webp', cell: 'A-12', material: 'Металл', dimensions: '12x8x8 см', desc: 'Металлический планетарный редуктор.', note: 'Смазывать литиевой смазкой.' },
            { id: 102, article: 'R-101-1', name: 'Чаша блендера, 1500 мл', img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp', cell: 'B-03', material: 'Пластик', dimensions: '15x15x25 см', desc: 'Чаша 1.5 л.', note: 'Хрупкий пластик.' },
            { id: 103, article: 'R-101-8', name: 'Нож для мясорубки', img: 'https://mns-basket-cdn-03.geobasket.net/vol2640/part264083/264083793/images/c516x688/1.webp', cell: 'A-08', material: 'Нержавеющая сталь', dimensions: '7x7x2 см', desc: 'Нож 4 лезвия.', note: 'Меняется с решёткой.' },
            { id: 104, article: 'R-101-12', name: 'Насадка пресс 4 в 1 для печенья', img: 'https://mns-basket-cdn-03.geobasket.net/vol2771/part277104/277104282/images/c516x688/1.webp', cell: 'C-05', material: 'Пластик', dimensions: '20x15x10 см', desc: 'Для печенья.', note: '' },
            { id: 105, article: 'R-101-19', name: 'Основная плата управления', img: 'https://mns-basket-cdn-04.geobasket.net/vol10561/part1056176/1056176413/images/c516x688/1.webp', cell: 'D-01', material: 'Текстолит', dimensions: '10x8x2 см', desc: 'Плата с микроконтроллером.', note: 'Не бросать!' },
            { id: 106, article: 'R-101-25', name: 'Зубчатый ремень', img: 'https://mns-basket-cdn-03.geobasket.net/vol2821/part282117/282117717/images/c516x688/1.webp', cell: 'B-07', material: 'Резина', dimensions: '30x1x5 см', desc: 'Приводной ремень.', note: '' },
            { id: 107, article: 'R-101-50', name: 'Кофемолка (насадка)', img: 'https://mns-basket-cdn-04.geobasket.net/vol10561/part1056176/1056176413/images/c516x688/1.webp', cell: 'C-10', material: 'Пластик', dimensions: '10x10x20 см', desc: 'Насадка-кофемолка.', note: 'Не поставляется с 2025 г.' }
        ]
    },
    { 
        id: 2, brandId: 1, sku: 'R112-900', 
        name: 'Кухонный комбайн RAGEX, цвет 900', 
        archived: false,
        img: 'https://mns-basket-cdn-03.geobasket.net/vol2549/part254927/254927148/images/big/1.webp',
        parts: [
            { id: 201, article: 'R-112-1', name: 'Чаша 4.5 л', img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp', cell: 'B-15', material: 'Металл', dimensions: '20x20x20 см', desc: 'Металлическая чаша.', note: '' },
            { id: 202, article: 'R-112-5', name: 'Венчик', img: 'https://mns-basket-cdn-03.geobasket.net/vol2640/part264083/264083793/images/c516x688/1.webp', cell: 'A-20', material: 'Металл', dimensions: '10x10x15 см', desc: 'Насадка венчик.', note: '' }
        ]
    },
    { 
        id: 3, brandId: 2, sku: 'MUM-500', 
        name: 'Кухонный комбайн BOSCH', 
        archived: true,
        img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp',
        parts: [
            { id: 301, article: 'B-MUM-1', name: 'Чаша BOSCH', img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp', cell: 'B-30', material: 'Пластик', dimensions: '18x18x20 см', desc: 'Чаша 3.9 л.', note: '' }
        ]
    }
];

// --- Пользователи по умолчанию ---
const DEFAULT_USERS = [
    { id: 1, fullName: 'Администраторов А.А.', login: 'admin', passwordHash: 'hash_admin123', role: 'Администратор', locationCode: '701', status: 'active' },
    { id: 2, fullName: 'Соколов В.М.', login: 'sokolov', passwordHash: 'hash_123456', role: 'Руководитель', locationCode: '701', status: 'active' },
    { id: 3, fullName: 'Ковалёва Е.С.', login: 'kovaleva', passwordHash: 'hash_123456', role: 'Приёмщик', locationCode: '702', status: 'active' },
    { id: 4, fullName: 'Петров И.И.', login: 'petrov', passwordHash: 'hash_123456', role: 'Инженер', locationCode: '701', status: 'active' },
    { id: 5, fullName: 'Смирнов А.В.', login: 'smirnov', passwordHash: 'hash_123456', role: 'Инженер', locationCode: '701', status: 'blocked' }
];

// --- Спецификации и заметки по моделям (карточка "О модели") ---
let modelSpecs = { 
    'R101-200': [ 
        { key: 'Время непрерывной работы', value: '10 минут (перерыв 5)' }, 
        { key: 'Материал шестеренок', value: 'Металл (усиленный)' }, 
        { key: 'Материал аксессуаров', value: 'Нержавеющая сталь' }, 
        { key: 'Обмотка двигателя', value: 'Медная' }, 
        { key: 'Мощность', value: '1500 Вт' } 
    ] 
};

let modelNotes = { 
    'R101-200': "Часто выходит из строя коннектор мясорубки. Проверить деталь R-101-21.\n\nВ последней партии (ноябрь 2026) забыли положить нож для мясорубки!" 
};

// --- Справочник комплектации моделей ---
const modelKit = {
    'R101-200': ['Коробка', 'Инструкция', 'Чаша', 'Нож', 'Сетевой шнур']
};

// --- Мастер-каталог запчастей (для выбора при диагностике) ---
const masterPartsList = [
    { id: 'motor', name: 'Двигатель RageX 500W', img: 'https://mns-basket-cdn-02.geobasket.net/vol10561/part1056176/1056176429/images/c516x688/1.webp' },
    { id: 'gearbox', name: 'Редуктор R-101-32', img: 'https://mns-basket-cdn-02.geobasket.net/vol10561/part1056176/1056176429/images/c516x688/1.webp' },
    { id: 'knife', name: 'Нож для мясорубки', img: 'https://mns-basket-cdn-03.geobasket.net/vol2640/part264083/264083793/images/c516x688/1.webp' },
    { id: 'bowl', name: 'Чаша блендера 1500 мл', img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp' },
    { id: 'board', name: 'Плата управления', img: 'https://mns-basket-cdn-04.geobasket.net/vol10561/part1056176/1056176413/images/c516x688/1.webp' }
];

// --- База симптомов (для ремонта) ---
let availablePartsDB = {
    'motor': { id: 'motor', name: 'Двигатель RageX 500W', img: 'https://mns-basket-cdn-02.geobasket.net/vol10561/part1056176/1056176429/images/c516x688/1.webp', inStock: true, symptom: 'T1 - Не включается' },
    'gearbox': { id: 'gearbox', name: 'Редуктор R-101-32', img: 'https://mns-basket-cdn-02.geobasket.net/vol10561/part1056176/1056176429/images/c516x688/1.webp', inStock: true, symptom: 'T2 - Не крутится мясорубка' },
    'knife': { id: 'knife', name: 'Нож для мясорубки', img: 'https://mns-basket-cdn-03.geobasket.net/vol2640/part264083/264083793/images/c516x688/1.webp', inStock: true, symptom: 'A2 - Затупился нож' },
    'bowl': { id: 'bowl', name: 'Чаша блендера 1500 мл', img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp', inStock: false, symptom: 'A1 - Разбита чаша' }
};